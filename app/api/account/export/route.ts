import { NextResponse } from "next/server";
import { requireMe } from "@/lib/api";
import { getMyData, getUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const [user, data] = await Promise.all([getUser(me.email), getMyData(me.email)]);
  const payload = {
    exportedAt: new Date().toISOString(),
    note: "Everything Pepper stores about you.",
    user: user ? { email: user.email, displayName: user.display_name, createdAt: user.created_at } : null,
    ...data,
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="pepper-my-data.json"',
    },
  });
}
