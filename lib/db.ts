import "server-only";
import postgres from "postgres";

/**
 * Pepper stores exactly four things per student:
 *   1. their DS email + the display name they picked (users)
 *   2. their notes (notes)
 *   3. their progress — quiz answers, practice attempts, things marked done (progress)
 *   4. their thumbs up / down on classmates' tips (tip_votes) — only totals are ever shown
 * Nothing else. Deleting the user row cascades to everything.
 *
 * Separately, issue reports (reports + report_images) hold what someone typed and attached when reporting
 * a problem. They are anonymous unless the reporter chose to include their DS email.
 */

type Sql = ReturnType<typeof postgres>;

const globalForDb = globalThis as unknown as { __pepperSql?: Sql; __pepperSchema?: Promise<void> };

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
        select to_regclass('public.progress') is not null and to_regclass('public.users_name_key') is not null as ok`;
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
  return getSql();
}

/** Trouble reaching the database, as opposed to a mistake in what we asked it. */
const LOST = new Set(["CONNECTION_CLOSED", "CONNECTION_ENDED", "CONNECTION_DESTROYED", "CONNECT_TIMEOUT", "ECONNRESET", "ECONNREFUSED", "EPIPE", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN", "57P01", "57P02", "57P03", "08000", "08001", "08003", "08006", "53300"]);
export const isLost = (e: unknown) => LOST.has(String((e as { code?: string })?.code ?? ""));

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
      if (!isLost(e) || attempt >= 3 || Date.now() - began > 8000) throw e;
      if (used && globalForDb.__pepperSql === used) {
        globalForDb.__pepperSql = undefined;
        used.end({ timeout: 1 }).catch(() => {});
      }
      await new Promise((r) => setTimeout(r, 200 * 3 ** attempt + Math.random() * 150));
    }
  }
}
