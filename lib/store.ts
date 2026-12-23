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

export async function setDisplayName(email: string, name: string) {
  const sql = await db();
  await sql`update users set display_name = ${name} where email = ${email}`;
}

/** Everything the browser needs after sign-in, in one round trip. */
export async function getMyData(email: string) {
  const sql = await db();
  const [row] = await sql<{ name: string | null; created: string | null; notes: MyNote[]; progress: MyProgress[] }[]>`
    select
      (select display_name from users where email = ${email}) as name,
      (select to_json(created_at) #>> '{}' from users where email = ${email}) as created,
      coalesce((select json_agg(json_build_object('scope', scope, 'body', body, 'isPublic', is_public, 'updatedAt', updated_at) order by updated_at desc)
        from notes where email = ${email}), '[]') as notes,
      coalesce((select json_agg(json_build_object('key', key, 'value', value, 'updatedAt', updated_at))
        from progress where email = ${email}), '[]') as progress`;
  const iso = (d: string) => new Date(d).toISOString();
  return {
    name: row.name,
    createdAt: row.created ? iso(row.created) : null,
    notes: row.notes.map((n) => ({ ...n, updatedAt: iso(n.updatedAt) })),
    progress: row.progress.map((p) => ({ ...p, updatedAt: iso(p.updatedAt) })),
  };
}
type MyNote = { scope: string; body: string; isPublic: boolean; updatedAt: string };
type MyProgress = { key: string; value: unknown; updatedAt: string };

/** Runs a write; if the user row is missing (a cookie that outlived a DB reset), adds it and tries once more. */
export async function withUserRow<T>(email: string, name: string, write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (e) {
    if ((e as { code?: string }).code !== "23503") throw e; // foreign_key_violation
    await upsertUser(email, name);
    return write();
  }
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
