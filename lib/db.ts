import "server-only";
import postgres from "postgres";

/**
 * Pepper stores exactly three things per student:
 *   1. their DS email + a display name (users)
 *   2. their notes (notes)
 *   3. their progress — quiz answers, practice attempts, things marked done (progress)
 * Nothing else. Deleting the user row cascades to everything.
 */

type Sql = ReturnType<typeof postgres>;

const globalForDb = globalThis as unknown as { __pepperSql?: Sql; __pepperSchema?: Promise<void> };

function connectionString() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See README → Deploying.");
  return url;
}

export function getSql(): Sql {
  if (!globalForDb.__pepperSql) {
    const url = connectionString();
    const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url) || url.includes("host=/");
    globalForDb.__pepperSql = postgres(url, {
      max: 3,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false, // safe with pooled (pgbouncer) connection strings such as Neon's
      ssl: isLocal ? false : "require",
      onnotice: () => {},
    });
  }
  return globalForDb.__pepperSql;
}

export function ensureSchema(): Promise<void> {
  if (!globalForDb.__pepperSchema) {
    const sql = getSql();
    globalForDb.__pepperSchema = (async () => {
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
        create table if not exists progress (
          email text not null references users(email) on delete cascade,
          key text not null,
          value jsonb not null,
          updated_at timestamptz not null default now(),
          primary key (email, key)
        )`;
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
