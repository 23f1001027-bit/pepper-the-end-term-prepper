import { NextResponse } from "next/server";
import { steady } from "@/lib/db";
import { answer, bad, guarded, readJson, requireMe } from "@/lib/api";
import { deleteNote, savedNote, saveNote, withUserRow } from "@/lib/store";
import { forgetTips, refreshTips } from "@/lib/tips";
import { SCOPE_RE } from "@/lib/validate";
import { countWords, NOTE_BODY_MAX, noteFits, NOTE_WORDS_MAX, normaliseBody } from "@/lib/richnote";

export const POST = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req, NOTE_BODY_MAX + 4000);
  if (!body) return bad("Invalid JSON");
  const { scope, text, isPublic } = body;
  if (typeof scope !== "string" || !SCOPE_RE.test(scope)) return bad("Invalid scope");
  if (typeof text !== "string") return bad("Invalid note");
  const norm = normaliseBody(text);
  if (!norm.ok) return bad(norm.error);
  // Notes from before the limit can still be edited, just not made longer.
  if (countWords(norm.text) > NOTE_WORDS_MAX && !noteFits(norm.body, await steady(() => savedNote(me.email, scope)))) return bad(`Notes can be at most ${NOTE_WORDS_MAX} words.`);
  const { updatedAt, hidden } = await withUserRow(me.email, () => saveNote(me.email, scope, norm.body, isPublic === true));
  if (hidden) forgetTips();
  else refreshTips();
  return answer({ ok: true, updatedAt });
});

export const DELETE = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (!body || typeof body.scope !== "string" || !SCOPE_RE.test(body.scope)) return bad("Invalid scope");
  const { scope } = body;
  if (await steady(() => deleteNote(me.email, scope))) forgetTips();
  return answer({ ok: true });
});
