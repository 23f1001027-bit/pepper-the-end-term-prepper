import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isArchived } from "./dates";
import { currentEvery, isLost } from "./db";
import { isAllowedEmail } from "./validate";

export type Me = { email: string };

export async function currentMe(): Promise<Me | null> {
  if (isArchived()) return null;
  const s = await auth();
  const email = s?.user?.email?.toLowerCase();
  return isAllowedEmail(email) ? { email } : null;
}

export async function requireMe(): Promise<Me | NextResponse> {
  return (await currentMe()) ?? NextResponse.json({ error: "Sign in with your DS email first." }, { status: 401 });
}

export async function readJson(req: Request, maxBytes = 16_000): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * Last line of defence for an API route: whatever goes wrong inside, the browser gets a clear JSON answer it knows
 * how to retry, never a crashed page.
 */
export const guarded = (handler: (req: Request) => Promise<Response>) => async (req: Request) => {
  try {
    return await handler(req);
  } catch (e) {
    const lost = isLost(e);
    console.error("[pepper]", new URL(req.url).pathname, lost ? "database unreachable" : "failed", (e as Error)?.message);
    return NextResponse.json(
      { error: lost ? "Pepper's database is taking a moment. Trying again shortly." : "Something went wrong on Pepper's side. Please try again." },
      { status: lost ? 503 : 500, headers: { "Cache-Control": "no-store", ...(lost ? { "Retry-After": "3" } : {}) } },
    );
  }
};

/** An answer that also tells the browser how often it may save (see lib/budget.ts). */
export const answer = (data: object, init?: ResponseInit) => NextResponse.json({ ...data, every: currentEvery() }, init);

export const bad = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });
