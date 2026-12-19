import { NextResponse } from "next/server";
import { bad, ensureUserRow, readJson, requireMe } from "@/lib/api";
import { deleteNote, saveNote } from "@/lib/store";
import { NOTE_MAX, SCOPE_RE } from "@/lib/validate";

export async function POST(req: Request) {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req, NOTE_MAX * 4 + 2000);
  if (!body) return bad("Invalid JSON");
  const { scope, text, isPublic } = body;
  if (typeof scope !== "string" || !SCOPE_RE.test(scope)) return bad("Invalid scope");
  if (typeof text !== "string" || text.length > NOTE_MAX) return bad(`Notes can be at most ${NOTE_MAX} characters.`);
  await ensureUserRow(me);
  const updatedAt = await saveNote(me.email, scope, text, isPublic === true);
  return NextResponse.json({ ok: true, updatedAt });
}

export async function DELETE(req: Request) {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (!body || typeof body.scope !== "string" || !SCOPE_RE.test(body.scope)) return bad("Invalid scope");
  await deleteNote(me.email, body.scope);
  return NextResponse.json({ ok: true });
}
