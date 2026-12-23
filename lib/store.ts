import "server-only";
import { db, steady } from "./db";

export type NoteRow = { scope: string; body: string; isPublic: boolean; updatedAt: string };
export type ProgressRow = { key: string; value: unknown; updatedAt: string };
export type PublicNote = { id: string; scope: string; body: string; author: string; updatedAt: string; mine: boolean; up: number; down: number; my: number };
/** For community achievements. "ups" and "best" only count tips that are shared right now. */
export type CommunityStats = { cast: number; ups: number; best: number };

function escapeLike(s: string) {
  return s.replace(/[\\%_]/g, (c) => "\\" + c);
}

/** New accounts start without a name: people pick their own on their first visit (see chooseName). */
export async function upsertUser(email: string) {
  const sql = await db();
  await sql`insert into users (email, display_name) values (${email}, '') on conflict (email) do nothing`;
}

export async function nameTaken(email: string, key: string) {
  const sql = await db();
  const rows = await sql`select 1 from users where name_key = ${key} and email <> ${email}`;
  return rows.length > 0;
}

/** Sets a display name, once and for good. The database refuses duplicates, even if two people ask at the same moment. */
export async function chooseName(email: string, name: string, key: string): Promise<{ status: "ok" | "already"; name: string } | { status: "taken" }> {
  const sql = await db();
  try {
    const set = await sql`update users set display_name = ${name}, name_key = ${key} where email = ${email} and name_key is null returning email`;
    if (set.length) return { status: "ok", name };
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return { status: "taken" }; // unique_violation
    throw e;
  }
  const [u] = await sql<{ display_name: string; name_key: string }[]>`select display_name, name_key from users where email = ${email}`;
  // The same request sent twice (a retry after a dropped connection) counts as the first one succeeding.
  return { status: u.name_key === key ? "ok" : "already", name: u.display_name };
}

/** Everything the browser needs after sign-in, in one round trip. */
export async function getMyData(email: string) {
  const sql = await db();
  const [row] = await sql<{ name: string | null; created: string | null; notes: MyNote[]; progress: MyProgress[]; community: CommunityStats }[]>`
    select
      (select display_name from users where email = ${email} and name_key is not null) as name,
      (select to_json(created_at) #>> '{}' from users where email = ${email}) as created,
      coalesce((select json_agg(json_build_object('scope', scope, 'body', body, 'isPublic', is_public, 'updatedAt', updated_at) order by updated_at desc)
        from notes where email = ${email}), '[]') as notes,
      coalesce((select json_agg(json_build_object('key', key, 'value', value, 'updatedAt', updated_at))
        from progress where email = ${email}), '[]') as progress,
      (select json_build_object(
        'cast', (select count(*) from tip_votes where voter = ${email}),
        'ups', coalesce(sum(t.ups), 0), 'best', coalesce(max(t.ups), 0))
        from (select count(*) as ups from notes n join tip_votes v using (tip_id)
          where n.email = ${email} and n.is_public and v.value = 1 group by n.tip_id) t) as community`;
  const iso = (d: string) => new Date(d).toISOString();
  return {
    name: row.name,
    createdAt: row.created ? iso(row.created) : null,
    notes: row.notes.map((n) => ({ ...n, updatedAt: iso(n.updatedAt) })),
    progress: row.progress.map((p) => ({ ...p, updatedAt: iso(p.updatedAt) })),
    community: row.community,
  };
}
type MyNote = { scope: string; body: string; isPublic: boolean; updatedAt: string };
type MyProgress = { key: string; value: unknown; updatedAt: string };

/** Runs a write; if the user row is missing (a cookie that outlived a DB reset), adds it and tries once more. */
export async function withUserRow<T>(email: string, write: () => Promise<T>): Promise<T> {
  try {
    return await steady(write);
  } catch (e) {
    if ((e as { code?: string }).code !== "23503") throw e; // foreign_key_violation
    await steady(() => upsertUser(email));
    return steady(write);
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
  const where = opts.scope ? sql`n.scope = ${opts.scope}` : sql`n.scope like ${escapeLike(opts.prefix ?? "") + "%"}`;
  const rows = await sql<{ id: string; scope: string; body: string; author: string; updated_at: Date; mine: boolean; up: number; down: number; my: number }[]>`
    with t as (
      select n.tip_id, n.scope, n.body, n.updated_at, n.email,
        case when u.name_key is null then 'A classmate' else u.display_name end as display_name from notes n join users u using (email)
      where n.is_public and ${where} order by n.updated_at desc limit ${limit})
    select t.tip_id::text as id, t.scope, t.body, t.display_name as author, t.updated_at, t.email = ${viewer} as mine,
      count(*) filter (where v.value = 1)::int as up, count(*) filter (where v.value = -1)::int as down,
      coalesce(max(v.value) filter (where v.voter = ${viewer}), 0)::int as my
    from t left join tip_votes v using (tip_id)
    group by t.tip_id, t.scope, t.body, t.display_name, t.updated_at, t.email
    order by t.updated_at desc`;
  return rows.map<PublicNote>(({ updated_at, ...r }) => ({ ...r, updatedAt: updated_at.toISOString() }));
}

/** Thumbs up (1), thumbs down (-1) or neither (0). Null if the tip is gone, no longer shared, or the voter's own. */
export async function voteTip(voter: string, id: string, value: number) {
  const sql = await db();
  const [tip] = await sql`select 1 from notes where tip_id = ${id}::uuid and is_public and email <> ${voter}`;
  if (!tip) return null;
  if (value === 0) await sql`delete from tip_votes where tip_id = ${id}::uuid and voter = ${voter}`;
  else
    await sql`
      insert into tip_votes (tip_id, voter, value) values (${id}::uuid, ${voter}, ${value})
      on conflict (tip_id, voter) do update set value = excluded.value`;
  const [r] = await sql<{ up: number; down: number; my: number; cast: number }[]>`
    select count(*) filter (where value = 1)::int as up, count(*) filter (where value = -1)::int as down,
      coalesce(max(value) filter (where voter = ${voter}), 0)::int as my,
      (select count(*)::int from tip_votes where voter = ${voter}) as cast
    from tip_votes where tip_id = ${id}::uuid`;
  return r;
}

/** What this person has voted, for the "download all my data" file. */
export async function myVotes(email: string) {
  const sql = await db();
  const rows = await sql<{ scope: string; value: number }[]>`
    select n.scope, v.value::int as value from tip_votes v join notes n using (tip_id) where v.voter = ${email} order by n.scope`;
  return rows.map((r) => ({ tipOn: r.scope, vote: r.value > 0 ? "up" : "down" }));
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
