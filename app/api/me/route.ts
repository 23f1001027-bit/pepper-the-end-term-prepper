import { NextResponse } from "next/server";
import { steady } from "@/lib/db";
import { currentMe, guarded } from "@/lib/api";
import { getMyData, upsertUser } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Who am I, plus my notes and progress. Pages are static, so the browser asks this once per visit. */
export const GET = guarded(async () => {
  const headers = { "Cache-Control": "private, no-store" };
  const me = await currentMe();
  if (!me) return NextResponse.json({ user: null }, { headers }); // guests never touch the database
  let data = await steady(() => getMyData(me.email));
  if (!data.name) {
    await steady(() => upsertUser(me.email, me.name));
    data = { ...data, name: me.name, createdAt: new Date().toISOString() };
  }
  return NextResponse.json(
    { user: { email: me.email, name: data.name, createdAt: data.createdAt }, notes: data.notes, progress: data.progress, community: data.community },
    { headers },
  );
});
