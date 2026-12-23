import { NextResponse } from "next/server";
import { steady } from "@/lib/db";
import { answer, bad, guarded, readJson, requireMe } from "@/lib/api";
import { deleteProgress, deleteProgressPrefix, setProgress, setProgressMany, withUserRow } from "@/lib/store";
import { KEY_RE } from "@/lib/validate";

export const POST = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req, 400_000);
  if (!body) return bad("Invalid JSON");
  if (Array.isArray(body.items)) {
    // Batched saves: the browser collects changes for a moment and sends them together (see PepperProvider).
    const items = body.items
      .slice(0, 400)
      .filter((it): it is { key: string; value: unknown } =>
        !!it && typeof it === "object" && typeof it.key === "string" && KEY_RE.test(it.key) && it.value !== undefined && JSON.stringify(it.value).length <= 8000);
    const unique = [...new Map(items.map((it) => [it.key, it])).values()];
    // null = reset or undone
    const gone = unique.filter((it) => it.value === null).map((it) => it.key);
    await withUserRow(me.email, () => setProgressMany(me.email, unique.filter((it) => it.value !== null)));
    if (gone.length) await steady(() => deleteProgress(me.email, gone));
    return answer({ ok: true, saved: unique.length });
  }
  if (JSON.stringify(body).length > 16_000) return bad("Too large");
  const { key, value } = body;
  if (typeof key !== "string" || !KEY_RE.test(key)) return bad("Invalid key");
  if (value === undefined || JSON.stringify(value).length > 8000) return bad("Invalid value");
  const updatedAt = await withUserRow(me.email, () => setProgress(me.email, key, value));
  return answer({ ok: true, updatedAt });
});

export const DELETE = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (!body) return bad("Invalid JSON");
  if (typeof body.prefix === "string") {
    if (!KEY_RE.test(body.prefix) || body.prefix.length < 4) return bad("Invalid prefix");
    const { prefix } = body;
    await steady(() => deleteProgressPrefix(me.email, prefix));
  } else if (Array.isArray(body.keys)) {
    const keys = body.keys.filter((k): k is string => typeof k === "string" && KEY_RE.test(k)).slice(0, 200);
    await steady(() => deleteProgress(me.email, keys));
  } else return bad("Nothing to delete");
  return NextResponse.json({ ok: true });
});
