/** What Pepper keeps in the browser, and how to wipe it. Private copies are keyed by account. */
export const LEGACY_GUEST = "pepper-guest-progress";
export const carryKey = "pepper-carry";
export const pendingKey = (email: string) => `pepper-pending:${email}`;
export const draftKey = (email: string, scope: string) => `pepper-draft:${email}:${scope}`;

export function readJSON<T>(store: Storage, key: string): T | null {
  try {
    const v = JSON.parse(store.getItem(key) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

export function writeJSON(store: Storage, key: string, value: unknown) {
  try {
    if (value === null) store.removeItem(key);
    else store.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the server copy still works */
  }
}

/** Removes this account's unsaved drafts and queued progress (shared computers). */
export function clearPrivate(email: string) {
  try {
    for (const k of Object.keys(localStorage)) if (k === pendingKey(email) || k.startsWith(draftKey(email, ""))) localStorage.removeItem(k);
  } catch { /* blocked */ }
}
