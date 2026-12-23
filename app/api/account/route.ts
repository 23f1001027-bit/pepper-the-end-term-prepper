import { NextResponse } from "next/server";
import { bad, readJson, requireMe } from "@/lib/api";
import { deleteAccount, setDisplayName, upsertUser } from "@/lib/store";
import { cleanName } from "@/lib/validate";

export async function PATCH(req: Request) {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  const name = cleanName(body?.name);
  if (!name) return bad("Please enter a name (1–40 characters).");
  await upsertUser(me.email, me.name);
  await setDisplayName(me.email, name);
  return NextResponse.json({ ok: true, name });
}

export async function DELETE(req: Request) {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (body?.confirm !== "DELETE") return bad('Type "DELETE" to confirm.');
  await deleteAccount(me.email);
  return NextResponse.json({ ok: true });
}
