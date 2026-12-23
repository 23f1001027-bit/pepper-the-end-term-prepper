import { NextResponse } from "next/server";
import { bad, guarded, readJson, requireMe } from "@/lib/api";
import { voteTip, withUserRow } from "@/lib/store";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Thumbs up / down on a classmate's shared tip. One vote each, changeable, never on your own. */
export const POST = guarded(async (req: Request) => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const body = await readJson(req);
  if (!body || typeof body.id !== "string" || !UUID.test(body.id)) return bad("Unknown tip");
  const { id, value } = body;
  if (value !== 1 && value !== -1 && value !== 0) return bad("Invalid vote");
  const now = await withUserRow(me.email, me.name, () => voteTip(me.email, id as string, value));
  return now ? NextResponse.json(now) : bad("You can't vote on this tip.", 404);
});
