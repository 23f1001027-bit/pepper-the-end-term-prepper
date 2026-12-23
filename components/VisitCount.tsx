"use client";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const KEY = "pepper-counted";
/**
 * Anonymous visit counts (Vercel Web Analytics: no cookies, nothing tied to a person). The free plan stops counting
 * after 50,000 page views a month, so each part of the site counts once per visit, not on every click.
 */
function once(e: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(e.url);
  const part = "/" + url.pathname.split("/").filter(Boolean).slice(0, 2).join("/");
  if (part.startsWith("/admin")) return null;
  try {
    const seen: string[] = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    if (seen.includes(part)) return null;
    sessionStorage.setItem(KEY, JSON.stringify([...seen, part]));
  } catch { /* storage blocked: count it anyway */ }
  return { ...e, url: url.origin + part };
}

export const VisitCount = () => <Analytics beforeSend={once} />;
