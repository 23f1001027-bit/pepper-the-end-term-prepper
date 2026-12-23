import { NextResponse } from "next/server";
import { guarded, requireMe } from "@/lib/api";
import { tipsFor } from "@/lib/tips";
import { SCOPE_RE } from "@/lib/validate";

export const dynamic = "force-dynamic";

export const GET = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") ?? undefined;
  const prefix = url.searchParams.get("prefix") ?? "";
  if (scope && !SCOPE_RE.test(scope)) return NextResponse.json({ error: "Invalid scope" }, { status: 400 });
  if (prefix && !SCOPE_RE.test(prefix)) return NextResponse.json({ error: "Invalid prefix" }, { status: 400 });
  const notes = await tipsFor(me.email, { scope, prefix, limit: Math.min(Number(url.searchParams.get("limit")) || 60, 200), seldom: url.searchParams.get("saver") === "1" });
  return NextResponse.json({ notes });
});
