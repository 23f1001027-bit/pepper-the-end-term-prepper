import "server-only";
import { AsyncLocalStorage } from "async_hooks";
import { createHmac } from "crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { after } from "next/server";
import { steady } from "./db";
import { allTips, type CachedTip } from "./store";

/**
 * Classmates' tips come from one shared copy instead of the database, which would otherwise be woken by every question
 * page anyone opens. There's a new copy every half hour, made while the database is awake for something else anyway;
 * until then readers get the last one. Emails are scrambled before they go in: that's enough to tell "is this mine?"
 * and nothing else.
 */
const scramble = (email: string) => createHmac("sha256", process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "pepper").update(email).digest("base64url").slice(0, 16);
const TAG = "tips";
const HALF_HOUR = 30 * 60_000;
const OLDEST = 3; // copies to look back through before waking the database for a reader
class NoCopy extends Error {}

/** Only true while someone is allowed to ask the database. Without it a missing copy is an error, which isn't cached. */
const mayAsk = new AsyncLocalStorage<boolean>();
const copy = unstable_cache(
  async (slot: number): Promise<CachedTip[]> => {
    if (!mayAsk.getStore()) throw new NoCopy(`no copy for ${slot}`);
    return steady(() => allTips(scramble));
  },
  ["tips-2"],
  { tags: [TAG], revalidate: 6 * 3600 },
);
const slotNow = () => Math.floor(Date.now() / HALF_HOUR);

async function read(): Promise<CachedTip[]> {
  const now = slotNow();
  for (let slot = now; slot > now - OLDEST; slot--) {
    try {
      return await copy(slot);
    } catch (e) {
      if (!(e instanceof NoCopy)) throw e;
    }
  }
  return mayAsk.run(true, () => copy(now));
}

let made = 0;
/** Call when the database has just been used: makes this half hour's copy, if there isn't one yet. */
export function refreshTips() {
  const now = slotNow();
  if (made === now) return;
  made = now;
  after(() => mayAsk.run(true, () => copy(now)).then(() => {}, () => { made = 0; }));
}

export async function tipsFor(email: string, opts: { scope?: string; prefix?: string; limit: number }) {
  const me = scramble(email);
  return (await read())
    .filter((t) => (opts.scope ? t.scope === opts.scope : t.scope.startsWith(opts.prefix ?? "")))
    .slice(0, opts.limit)
    .map(({ by, votes, ...t }) => {
      const v = Object.values(votes);
      return { ...t, mine: by === me, my: votes[me] ?? 0, up: v.filter((x) => x === 1).length, down: v.filter((x) => x === -1).length };
    });
}

/** Someone took a tip down: classmates must stop seeing it now, not at the next refresh. */
export const forgetTips = () => { made = 0; revalidateTag(TAG, { expire: 0 }); };
