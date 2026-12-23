import "server-only";
import postgres from "postgres";
import { saverEvery } from "./budget";

/**
 * Pepper stores exactly four things per student:
 *   1. their DS email + the display name they picked (users)
 *   2. their notes (notes)
 *   3. their progress — quiz answers, practice attempts, things marked done (progress)
 *   4. their thumbs up / down on classmates' tips (tip_votes) — only totals are ever shown
 * Nothing else. Deleting the user row cascades to everything.
 *
 * There is also one row (meter) counting how much of the free database plan is used up, see lib/budget.ts.
 *
 * Separately, issue reports (reports + report_images) hold what someone typed and attached when reporting
 * a problem. They are anonymous unless the reporter chose to include their DS email.
 */

type Sql = ReturnType<typeof postgres>;

const globalForDb = globalThis as unknown as { __pepperSql?: Sql; __pepperSchema?: Promise<void>; __pepperMeter?: Meter };

type Meter = { at: number; unsent: number; awakeSeconds: number; sent: number; known: boolean };

/** Vercel's Neon integration may add a custom prefix (e.g. STORAGE_DATABASE_URL), so look for any of them. */
const URL_NAMES = /(^|_)(DATABASE_URL|POSTGRES_URL)$/;

export function findDatabaseUrl(): { name: string; url: string } | null {
  for (const name of ["DATABASE_URL", "POSTGRES_URL"]) {
    const url = process.env[name];
    if (url) return { name, url };
  }
  const name = Object.keys(process.env).sort().find((k) => URL_NAMES.test(k) && process.env[k]);
  return name ? { name, url: process.env[name]! } : null;
}

function connectionString() {
  const found = findDatabaseUrl();
  if (!found) throw new Error("DATABASE_URL is not set. See README → Deploying.");
  return found.url;
}

export function getSql(): Sql {
  if (!globalForDb.__pepperSql) {
    const url = connectionString();
    const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url) || url.includes("host=/");
    globalForDb.__pepperSql = postgres(url, {
      max: 5, // per server instance; the pooled Neon URL shares real connections between instances
      idle_timeout: 20,
      connect_timeout: 6,
      prepare: false, // safe with pooled (pgbouncer) connection strings such as Neon's
      ssl: isLocal || /sslmode=disable/.test(url) ? false : "require",
      onnotice: () => {},
    });
  }
  return globalForDb.__pepperSql;
}

export function ensureSchema(): Promise<void> {
  if (!globalForDb.__pepperSchema) {
    const sql = getSql();
    globalForDb.__pepperSchema = (async () => {
      // Every cold start used to run all the DDL below. One cheap look tells us if it's already there.
      const [{ ok }] = await sql<{ ok: boolean }[]>`
        select to_regclass('public.progress') is not null and to_regclass('public.meter') is not null as ok`;
      if (ok) return;
      await sql.begin(async (sql) => {
      // Several instances can start at once: let one of them build the tables while the rest wait here.
      await sql`select pg_advisory_xact_lock(7373)`;
      await sql`
        create table if not exists users (
          email text primary key,
          display_name text not null,
          created_at timestamptz not null default now()
        )`;
      await sql`
        create table if not exists notes (
          email text not null references users(email) on delete cascade,
          scope text not null,
          body text not null default '',
          is_public boolean not null default false,
          updated_at timestamptz not null default now(),
          primary key (email, scope)
        )`;
      await sql`create index if not exists notes_public_scope on notes (scope) where is_public`;
      await sql`
        create table if not exists reports (
          id bigserial primary key,
          created_at timestamptz not null default now(),
          page text not null default '',
          kind text not null default 'other',
          message text not null,
          contact text,
          status text not null default 'open'
        )`;
      await sql`
        create table if not exists report_images (
          report_id bigint not null references reports(id) on delete cascade,
          idx int not null,
          mime text not null,
          data bytea not null,
          primary key (report_id, idx)
        )`;
      await sql`
        create table if not exists progress (
          email text not null references users(email) on delete cascade,
          key text not null,
          value jsonb not null,
          updated_at timestamptz not null default now(),
          primary key (email, key)
        )`;
      // A tip needs a public handle to vote on, since its real key contains the author's email.
      await sql`alter table notes add column if not exists tip_id uuid not null default gen_random_uuid()`;
      await sql`create unique index if not exists notes_tip_id on notes (tip_id)`;
      await sql`
        create table if not exists tip_votes (
          tip_id uuid not null references notes(tip_id) on delete cascade,
          voter text not null references users(email) on delete cascade,
          value smallint not null check (value in (-1, 1)),
          primary key (tip_id, voter)
        )`;
      await sql`create index if not exists tip_votes_voter on tip_votes (voter)`;
      // Set once, when someone picks their display name. The unique index is what guarantees no two people share one.
      await sql`alter table users add column if not exists name_key text`;
      await sql`create unique index if not exists users_name_key on users (name_key)`;
      // 1.6 compute hours were used before counting began (23 Dec), which is 23040 seconds awake.
      await sql`
        create table if not exists meter (
          id int primary key check (id = 1),
          awake_s double precision not null default 23040,
          base_s double precision not null default 23040,
          sent bigint not null default 0,
          since timestamptz not null default now(),
          seen timestamptz not null default now()
        )`;
      await sql`insert into meter (id) values (1) on conflict do nothing`;
      });
    })().catch((err) => {
      globalForDb.__pepperSchema = undefined;
      throw err;
    });
  }
  return globalForDb.__pepperSchema;
}

export async function db() {
  await ensureSchema();
  await count().catch(() => {}); // counting must never get in the way of saving
  return getSql();
}

const meter = (): Meter => (globalForDb.__pepperMeter ??= { at: 0, unsent: 0, awakeSeconds: 0, sent: 0, known: false });

/**
 * Adds up how long the database has been awake. It only runs when the database is being used anyway, at most once a
 * minute per server, so it never wakes it up. A gap of more than 6 minutes means it went to sleep in between.
 */
async function count() {
  const m = meter();
  if (Date.now() - m.at < 60_000) return;
  m.at = Date.now();
  const bytes = m.unsent;
  m.unsent = 0;
  const [r] = await getSql()<{ awake_s: number; sent: string }[]>`
    with t as (
      update meter set awake_s = awake_s + least(greatest(extract(epoch from now() - seen), 0), 360), sent = sent + ${bytes}, seen = now()
      where id = 1 and (seen < now() - interval '50 seconds' or ${bytes} > 0) returning awake_s, sent)
    select awake_s, sent::text from t union all select awake_s, sent::text from meter where not exists (select 1 from t)`;
  Object.assign(m, { awakeSeconds: r.awake_s, sent: Number(r.sent), known: true });
}

/** Roughly how much the database just sent us, since that's limited too. */
export const countBytes = (n: number) => { meter().unsent += n; };
export const computeLimit = () => Number(process.env.PEPPER_COMPUTE_LIMIT) || 100;
/** How often browsers should save right now (0 = as they go), or undefined if this server hasn't looked yet. */
export const currentEvery = () => { const m = meter(); return m.known ? saverEvery(m, computeLimit()) : undefined; };

export type Usage = { awakeSeconds: number; baseSeconds: number; sent: number; since: Date; stored: number };
export async function readUsage(): Promise<Usage> {
  const sql = await db();
  const [r] = await sql<{ awake_s: number; base_s: number; sent: string; since: Date; stored: string }[]>`
    select awake_s, base_s, sent::text, since, pg_database_size(current_database())::text as stored from meter`;
  return { awakeSeconds: r.awake_s, baseSeconds: r.base_s, sent: Number(r.sent), since: r.since, stored: Number(r.stored) };
}
/** Replaces the estimate with what Neon's own usage page says. */
export async function correctUsage(awakeSeconds: number, sent: number | null) {
  const sql = await db();
  await sql`update meter set base_s = base_s + ${awakeSeconds} - awake_s, awake_s = ${awakeSeconds}, sent = coalesce(${sent}::bigint, sent)`;
  meter().at = 0;
}

/** Trouble reaching the database, as opposed to a mistake in what we asked it. */
const LOST = new Set(["CONNECTION_CLOSED", "CONNECTION_ENDED", "CONNECTION_DESTROYED", "CONNECT_TIMEOUT", "ECONNRESET", "ECONNREFUSED", "EPIPE", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN", "57P01", "57P02", "57P03", "08000", "08001", "08003", "08006", "53300"]);
/** Neon has paused the database because the plan's monthly allowance ran out. Nothing is deleted when that happens. */
export const isPaused = (e: unknown) => /quota|exceeded the|endpoint (is|has been) disabled/i.test(String((e as Error)?.message ?? ""));
export const isLost = (e: unknown) => LOST.has(String((e as { code?: string })?.code ?? "")) || isPaused(e);

/**
 * Runs database work and, if the connection drops (Neon waking up, a restart, a network blink), starts a fresh
 * connection and tries again. Everything passed in here is safe to run twice: reads, upserts and deletes.
 */
export async function steady<T>(work: () => Promise<T>): Promise<T> {
  const began = Date.now();
  for (let attempt = 0; ; attempt++) {
    const used = globalForDb.__pepperSql;
    try {
      return await work();
    } catch (e) {
      if (!isLost(e) || isPaused(e) || attempt >= 3 || Date.now() - began > 8000) throw e;
      if (used && globalForDb.__pepperSql === used) {
        globalForDb.__pepperSql = undefined;
        used.end({ timeout: 1 }).catch(() => {});
      }
      await new Promise((r) => setTimeout(r, 200 * 3 ** attempt + Math.random() * 150));
    }
  }
}
