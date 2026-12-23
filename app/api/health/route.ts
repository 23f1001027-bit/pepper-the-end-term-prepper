import { NextResponse } from "next/server";
import { ensureSchema, findDatabaseUrl } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Setup check for whoever deploys Pepper. Reports variable *names* and status only — never values.
 * It only connects to the database with ?db=1, so bots opening this page don't keep waking it up.
 */
export async function GET(req: Request) {
  const found = findDatabaseUrl();
  const out: Record<string, unknown> = {
    databaseVariable: found?.name ?? null,
    authSecret: !!(process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET),
    googleClient: !!process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_ID !== "placeholder",
  };
  if (!found) {
    out.database = "missing: no DATABASE_URL / POSTGRES_URL variable in this deployment";
  } else if (!new URL(req.url).searchParams.has("db")) {
    out.database = "not checked: add ?db=1 to test the connection";
    return NextResponse.json(out);
  } else {
    try {
      await ensureSchema();
      out.database = "ok";
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      // Strip anything that looks like a connection string before showing it.
      out.database = "error: " + msg.replace(/postgres(ql)?:\/\/\S+/gi, "[connection string]").slice(0, 200);
    }
  }
  return NextResponse.json(out, { status: out.database === "ok" ? 200 : 500 });
}
