import { NextResponse } from "next/server";
import { steady } from "@/lib/db";
import { answer, currentMe, guarded } from "@/lib/api";
import { refreshTips } from "@/lib/tips";
import { getMyData, upsertUser } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * Who am I, plus my notes and progress. Pages are static, so the browser asks this once per visit.
 * ?who=1 only says who, without touching the database. ?since= sends just what changed after that moment, for a
 * browser that already has a copy; the totals let it notice if something was deleted elsewhere.
 */
export const GET = guarded(async (req: Request) => {
  const headers = { "Cache-Control": "private, no-store" };
  const q = new URL(req.url).searchParams;
  const me = await currentMe();
  if (!me) return NextResponse.json({ user: null }, { headers }); // guests never touch the database
  if (q.get("who")) return NextResponse.json({ user: { email: me.email } }, { headers });
  const from = Date.parse(q.get("since") ?? "");
  const since = Number.isNaN(from) ? null : new Date(from - 60_000); // overlap a little, in case something was mid-save
  let data = await steady(() => getMyData(me.email, since));
  if (!data.createdAt) {
    await steady(() => upsertUser(me.email));
    data = { ...data, createdAt: new Date().toISOString() };
  }
  refreshTips();
  const { name, createdAt, ...rest } = data;
  return answer({ user: { email: me.email, name, createdAt }, ...rest, partial: !!since }, { headers });
});
