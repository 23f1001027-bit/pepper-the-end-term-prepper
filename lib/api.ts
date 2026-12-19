import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { cleanName, isAllowedEmail } from "./validate";
import { upsertUser } from "./store";

export type Me = { email: string; name: string };

export async function requireMe(): Promise<Me | NextResponse> {
  const s = await auth();
  const email = s?.user?.email?.toLowerCase();
  if (!isAllowedEmail(email)) return NextResponse.json({ error: "Sign in with your DS email first." }, { status: 401 });
  return { email, name: cleanName(s?.user?.name) ?? email.split("@")[0] };
}

/** Writes need the user row to exist (e.g. a cookie that outlived a DB reset). */
export async function ensureUserRow(me: Me) {
  await upsertUser(me.email, me.name);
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

export const bad = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });
