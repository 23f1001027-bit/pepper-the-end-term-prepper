import { NextResponse } from "next/server";
import { steady } from "@/lib/db";
import { bad, guarded, readJson, requireMe } from "@/lib/api";
import { deleteAccount } from "@/lib/store";
import { forgetTips } from "@/lib/tips";

export const DELETE = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (body?.confirm !== "DELETE") return bad('Type "DELETE" to confirm.');
  await steady(() => deleteAccount(me.email));
  forgetTips();
  return NextResponse.json({ ok: true });
});
