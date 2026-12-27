/**
 * Stands in for the server once Pepper is archived (see ARCHIVE_AT in lib/dates.ts). Everyone is the same made-up
 * student, the tips are made up too, and what a visitor does lasts until they reload. No request leaves the browser.
 */
import type { Tip } from "@/components/TipVotes";
import { DEMO_USER } from "./dates";
import data from "./demo-data.json";
import { checkDisplayName } from "./validate";

const now = () => new Date().toISOString();
const mine = new Map<string, number>(data.tips.filter((t) => t.my).map((t) => [t.id, t.my]));

export async function demoApi(path: string, _method = "GET", body?: unknown): Promise<any> {
  const url = new URL(path, "https://demo.invalid");
  const b = (body ?? {}) as { id?: string; value?: number };
  switch (url.pathname) {
    case "/api/me":
      return {
        user: DEMO_USER, notes: data.notes, progress: data.progress, community: { cast: mine.size, ups: 9, best: 6 },
        totals: { notes: data.notes.length, progress: data.progress.length }, now: now(), partial: false, every: 0,
      };
    case "/api/notes/public": {
      const scope = url.searchParams.get("scope"), prefix = url.searchParams.get("prefix") ?? "";
      return { notes: (data.tips as Tip[]).filter((t) => (scope ? t.scope === scope : t.scope.startsWith(prefix))) };
    }
    case "/api/notes/vote":
      if (b.value) mine.set(b.id!, b.value); else mine.delete(b.id!);
      return { cast: mine.size };
    case "/api/account/name": {
      const want = checkDisplayName(url.searchParams.get("name"));
      return "error" in want ? { free: false, why: want.error } : { free: true };
    }
    default:
      return { ok: true, updatedAt: now(), every: 0 };
  }
}
