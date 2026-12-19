import "server-only";
import { db } from "./db";

export type NoteRow = { scope: string; body: string; isPublic: boolean; updatedAt: string };
export type ProgressRow = { key: string; value: unknown; updatedAt: string };
export type PublicNote = { scope: string; body: string; author: string; updatedAt: string; mine: boolean };

function escapeLike(s: string) {
  return s.replace(/[\\%_]/g, (c) => "\\" + c);
}

export async function upsertUser(email: string, displayName: string) {
  const sql = await db();
  await sql`
    insert into users (email, display_name) values (${email}, ${displayName})
    on conflict (email) do nothing`;
}

export async function getUser(email: string) {
  const sql = await db();
  const rows = await sql<{ email: string; display_name: string; created_at: Date }[]>`
    select email, display_name, created_at from users where email = ${email}`;
  return rows[0] ?? null;
}

export async function setDisplayName(email: string, name: string) {
  const sql = await db();
  await sql`update users set display_name = ${name} where email = ${email}`;
}

export async function getMyData(email: string) {
  const sql = await db();
  const [notes, progress] = await Promise.all([
    sql<{ scope: string; body: string; is_public: boolean; updated_at: Date }[]>`
      select scope, body, is_public, updated_at from notes where email = ${email} order by updated_at desc`,
    sql<{ key: string; value: unknown; updated_at: Date }[]>`
      select key, value, updated_at from progress where email = ${email}`,
  ]);
  return {
    notes: notes.map((n) => ({ scope: n.scope, body: n.body, isPublic: n.is_public, updatedAt: n.updated_at.toISOString() })),
    progress: progress.map((p) => ({ key: p.key, value: p.value, updatedAt: p.updated_at.toISOString() })),
  };
}

export async function saveNote(email: string, scope: string, body: string, isPublic: boolean) {
  const sql = await db();
  const text = body; // already validated and cleaned by normaliseBody
  if (!text.trim()) {
    await sql`delete from notes where email = ${email} and scope = ${scope}`;
    return null;
  }
  const rows = await sql<{ updated_at: Date }[]>`
    insert into notes (email, scope, body, is_public, updated_at)
    values (${email}, ${scope}, ${text}, ${isPublic}, now())
    on conflict (email, scope) do update set body = excluded.body, is_public = excluded.is_public, updated_at = now()
    returning updated_at`;
  return rows[0].updated_at.toISOString();
}

export async function deleteNote(email: string, scope: string) {
  const sql = await db();
  await sql`delete from notes where email = ${email} and scope = ${scope}`;
}

export async function publicNotes(viewer: string, opts: { scope?: string; prefix?: string; limit?: number }) {
  const sql = await db();
  const limit = Math.min(opts.limit ?? 50, 200);
  const rows = opts.scope
    ? await sql<{ scope: string; body: string; display_name: string; updated_at: Date; email: string }[]>`
        select n.scope, n.body, u.display_name, n.updated_at, n.email from notes n join users u using (email)
        where n.is_public and n.scope = ${opts.scope} order by n.updated_at desc limit ${limit}`
    : await sql<{ scope: string; body: string; display_name: string; updated_at: Date; email: string }[]>`
        select n.scope, n.body, u.display_name, n.updated_at, n.email from notes n join users u using (email)
        where n.is_public and n.scope like ${escapeLike(opts.prefix ?? "") + "%"} order by n.updated_at desc limit ${limit}`;
  return rows.map<PublicNote>((r) => ({
    scope: r.scope,
    body: r.body,
    author: r.display_name,
    updatedAt: r.updated_at.toISOString(),
    mine: r.email === viewer,
  }));
}

export async function setProgress(email: string, key: string, value: unknown) {
  const sql = await db();
  const rows = await sql<{ updated_at: Date }[]>`
    insert into progress (email, key, value, updated_at) values (${email}, ${key}, ${sql.json(value as never)}, now())
    on conflict (email, key) do update set value = excluded.value, updated_at = now()
    returning updated_at`;
  return rows[0].updated_at.toISOString();
}

export async function setProgressMany(email: string, items: { key: string; value: unknown }[]) {
  if (!items.length) return;
  const sql = await db();
  const keys = items.map((i) => i.key);
  const vals = items.map((i) => JSON.stringify(i.value));
  await sql`
    insert into progress (email, key, value, updated_at)
    select ${email}, t.k, t.v::jsonb, now() from unnest(${keys}::text[], ${vals}::text[]) as t(k, v)
    on conflict (email, key) do update set value = excluded.value, updated_at = now()`;
}

export async function deleteProgress(email: string, keys: string[]) {
  const sql = await db();
  if (!keys.length) return;
  await sql`delete from progress where email = ${email} and key in ${sql(keys)}`;
}

export async function deleteProgressPrefix(email: string, prefix: string) {
  const sql = await db();
  await sql`delete from progress where email = ${email} and key like ${escapeLike(prefix) + "%"}`;
}

export async function deleteAccount(email: string) {
  const sql = await db();
  await sql`delete from users where email = ${email}`;
}
