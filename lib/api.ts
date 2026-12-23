import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { cleanName, isAllowedEmail } from "./validate";

export type Me = { email: string; name: string };

export async function currentMe(): Promise<Me | null> {
  const s = await auth();
  const email = s?.user?.email?.toLowerCase();
  return isAllowedEmail(email) ? { email, name: cleanName(s?.user?.name) ?? email.split("@")[0] } : null;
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

export const bad = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });
