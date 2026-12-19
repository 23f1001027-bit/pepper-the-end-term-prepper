import { NextResponse } from "next/server";
import { requireMe } from "@/lib/api";
import { getMyData, getUser, upsertUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  let user = await getUser(me.email);
  if (!user) {
    await upsertUser(me.email, me.name);
    user = await getUser(me.email);
  }
  const data = await getMyData(me.email);
  return NextResponse.json({
    user: { email: me.email, name: user?.display_name ?? me.name, createdAt: user?.created_at?.toISOString() ?? null },
    ...data,
  });
}
