import { NextResponse } from "next/server";
import { requireMe } from "@/lib/api";
import { getMyData } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const { name, createdAt, notes, progress } = await getMyData(me.email);
  const payload = {
    exportedAt: new Date().toISOString(),
    note: "Everything Pepper stores about you.",
    user: name ? { email: me.email, displayName: name, createdAt } : null,
    notes,
    progress,
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="pepper-my-data.json"',
    },
  });
}
