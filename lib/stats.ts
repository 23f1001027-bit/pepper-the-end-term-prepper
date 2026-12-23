import "server-only";
import { db } from "./db";

/** Totals for /admin/stats, worked out from what Pepper already stores. Nothing extra is recorded about anyone. */
export async function readStats() {
  const sql = await db();
  const [r] = await sql<{ people: number; today: number; week: number; active1: number; active7: number; ever: number; noters: number; notes: number; answerers: number; sharers: number; tips: number; days: { day: string; n: number }[] }[]>`
    with done as (
      select email, max(updated_at) as last from (
        select email, updated_at from notes union all select email, updated_at from progress) x group by email)
    select
      (select count(*)::int from users) as people,
      (select count(*)::int from users where (created_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date) as today,
      (select count(*)::int from users where created_at > now() - interval '7 days') as week,
      (select count(*)::int from done where last > now() - interval '24 hours') as active1,
      (select count(*)::int from done where last > now() - interval '7 days') as active7,
      (select count(*)::int from done) as ever,
      (select count(distinct email)::int from notes) as noters,
      (select count(*)::int from notes) as notes,
      (select count(distinct email)::int from progress) as answerers,
      (select count(distinct email)::int from notes where is_public) as sharers,
      (select count(*)::int from notes where is_public) as tips,
      (select json_agg(json_build_object('day', d::date, 'n', (select count(*) from users where (created_at at time zone 'Asia/Kolkata')::date = d::date)) order by d desc)
        from generate_series((now() at time zone 'Asia/Kolkata')::date - 13, (now() at time zone 'Asia/Kolkata')::date, interval '1 day') d) as days`;
  return r;
}
