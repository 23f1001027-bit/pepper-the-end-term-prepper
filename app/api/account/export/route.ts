import { NextResponse } from "next/server";
import { steady } from "@/lib/db";
import { guarded, requireMe } from "@/lib/api";
import { getMyData, myVotes } from "@/lib/store";

export const dynamic = "force-dynamic";

export const GET = guarded(async () => {
  const me = await requireMe();
  if (me instanceof NextResponse) return me;
  const { name, createdAt, notes, progress } = await steady(() => getMyData(me.email));
  const votes = await steady(() => myVotes(me.email));
  const payload = {
    exportedAt: new Date().toISOString(),
    note: "Everything Pepper stores about you.",
    user: createdAt ? { email: me.email, displayName: name, createdAt } : null,
    notes,
    progress,
    votes,
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="pepper-my-data.json"',
    },
  });
});
