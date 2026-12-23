import "server-only";
import { createHmac } from "crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { steady } from "./db";
import { allTips } from "./store";

/**
 * Classmates' tips come from one shared copy instead of the database, which would otherwise be woken by every question
 * page anyone opens. The copy is refreshed every 15 minutes, or hourly while the database is being spared. Emails are
 * scrambled before they go in: that's enough to tell "is this mine?" and nothing else.
 */
const scramble = (email: string) => createHmac("sha256", process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "pepper").update(email).digest("base64url").slice(0, 16);
const TAG = "tips";
const load = () => steady(() => allTips(scramble));
const often = unstable_cache(load, ["tips-1"], { tags: [TAG], revalidate: 15 * 60 });
const seldom = unstable_cache(load, ["tips-1-seldom"], { tags: [TAG], revalidate: 60 * 60 });

export async function tipsFor(email: string, opts: { scope?: string; prefix?: string; limit: number; seldom: boolean }) {
  const me = scramble(email);
  return (await (opts.seldom ? seldom() : often()))
    .filter((t) => (opts.scope ? t.scope === opts.scope : t.scope.startsWith(opts.prefix ?? "")))
    .slice(0, opts.limit)
    .map(({ by, votes, ...t }) => {
      const v = Object.values(votes);
      return { ...t, mine: by === me, my: votes[me] ?? 0, up: v.filter((x) => x === 1).length, down: v.filter((x) => x === -1).length };
    });
}

/** Someone took a tip down: classmates must stop seeing it now, not at the next refresh. */
export const forgetTips = () => revalidateTag(TAG, { expire: 0 });
