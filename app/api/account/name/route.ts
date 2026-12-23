import { NextResponse } from "next/server";
import { bad, guarded, readJson, requireMe } from "@/lib/api";
import { steady } from "@/lib/db";
import { chooseName, nameTaken, upsertUser } from "@/lib/store";
import { checkDisplayName } from "@/lib/validate";

export const dynamic = "force-dynamic";
const TAKEN = "That name is taken. Try another one.";

/** Is this name free? Only a hint while typing: choosing it below is what really decides. */
export const GET = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const want = checkDisplayName(new URL(req.url).searchParams.get("name"));
  if ("error" in want) return NextResponse.json({ free: false, why: want.error });
  const taken = await steady(() => nameTaken(me.email, want.key));
  return NextResponse.json(taken ? { free: false, why: TAKEN } : { free: true });
});

/** Picks a display name. Works once per account. */
export const POST = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const want = checkDisplayName((await readJson(req))?.name);
  if ("error" in want) return bad(want.error);
  await steady(() => upsertUser(me.email));
  const done = await steady(() => chooseName(me.email, want.name, want.key));
  if (done.status === "taken") return bad(TAKEN, 409);
  return NextResponse.json({ ok: true, name: done.name, already: done.status === "already" });
});
