import { NextResponse } from "next/server";
import { bad, ensureUserRow, readJson, requireMe } from "@/lib/api";
import { deleteProgress, deleteProgressPrefix, setProgress } from "@/lib/store";
import { KEY_RE } from "@/lib/validate";

export async function POST(req: Request) {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (!body) return bad("Invalid JSON");
  const { key, value } = body;
  if (typeof key !== "string" || !KEY_RE.test(key)) return bad("Invalid key");
  if (value === undefined || JSON.stringify(value).length > 8000) return bad("Invalid value");
  await ensureUserRow(me);
  const updatedAt = await setProgress(me.email, key, value);
  return NextResponse.json({ ok: true, updatedAt });
}

export async function DELETE(req: Request) {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (!body) return bad("Invalid JSON");
  if (typeof body.prefix === "string") {
    if (!KEY_RE.test(body.prefix) || body.prefix.length < 4) return bad("Invalid prefix");
    await deleteProgressPrefix(me.email, body.prefix);
  } else if (Array.isArray(body.keys)) {
    const keys = body.keys.filter((k): k is string => typeof k === "string" && KEY_RE.test(k)).slice(0, 200);
    await deleteProgress(me.email, keys);
  } else return bad("Nothing to delete");
  return NextResponse.json({ ok: true });
}
