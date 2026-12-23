/** What Pepper keeps in the browser, and how to wipe it. Private copies are keyed by account. */
export const LEGACY_GUEST = "pepper-guest-progress";
export const carryKey = "pepper-carry";
export const pendingKey = (email: string) => `pepper-pending:${email}`;
export const draftKey = (email: string, scope: string) => `pepper-draft:${email}:${scope}`;

/** This account's notes and progress as last seen, so Pepper opens (and keeps working) without the database. */
export const copyKey = (email: string) => `pepper-copy:${email}`;
export const votesKey = (email: string) => `pepper-votes:${email}`;
/** Our votes on tips. waiting = the account hasn't got it yet; was = what it has instead. */
export type OwnVote = { my: number; at: number; waiting?: boolean; was?: number };
export const ownVotes = (email: string) => readJSON<Record<string, OwnVote>>(localStorage, votesKey(email)) ?? {};
const isCopy = (k: string) => k.startsWith("pepper-copy:");
/** The one account this browser has a copy for (the newest, if a shared computer has several). */
export function findCopy<T extends { syncedAt: string; user: { email: string } }>(): T | null {
  try {
    return Object.keys(localStorage).filter(isCopy).flatMap((k) => readJSON<T>(localStorage, k) ?? []).sort((a, b) => b.syncedAt.localeCompare(a.syncedAt))[0] ?? null;
  } catch {
    return null;
  }
}

export function readJSON<T>(store: Storage, key: string): T | null {
  try {
    const v = JSON.parse(store.getItem(key) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

export function writeJSON(store: Storage, key: string, value: unknown) {
  const put = () => (value === null ? store.removeItem(key) : store.setItem(key, JSON.stringify(value)));
  try {
    put();
  } catch {
    // Full? The copy can be fetched again; unsaved work can't, so the copy makes room for it.
    try {
      for (const k of Object.keys(localStorage)) if (isCopy(k)) localStorage.removeItem(k);
      if (!isCopy(key)) put();
    } catch { /* blocked: the server copy still works */ }
  }
}

/** Note text typed in this browser that the server hasn't confirmed yet. */
/** base = when the saved version this was edited from was saved, by the server's clock. */
export type Draft = { body: string; isPublic: boolean; at: string; base?: string };

/**
 * Should this draft replace what the account has? Yes if nobody saved another version since it was started. Comparing
 * times alone isn't enough: `at` is this device's clock, which can be minutes off.
 */
export const supersedes = (draft: Draft, saved?: { updatedAt: string }) =>
  !saved || draft.at > saved.updatedAt || (!!draft.base && Date.parse(draft.base) === Date.parse(saved.updatedAt));
export function drafts(email: string): { key: string; scope: string; draft: Draft }[] {
  const start = draftKey(email, "");
  try {
    return Object.keys(localStorage).filter((k) => k.startsWith(start)).flatMap((key) => {
      const draft = readJSON<Draft>(localStorage, key);
      return draft && typeof draft.body === "string" ? [{ key, scope: key.slice(start.length), draft }] : [];
    });
  } catch {
    return [];
  }
}

/** Removes everything of this account's from the browser (shared computers). */
export function clearPrivate(email: string) {
  try {
    for (const k of Object.keys(localStorage)) if ([pendingKey, copyKey, votesKey].some((f) => f(email) === k) || k.startsWith(draftKey(email, ""))) localStorage.removeItem(k);
  } catch { /* blocked */ }
}
