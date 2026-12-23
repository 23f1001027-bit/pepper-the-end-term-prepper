/** Browser side of lib/budget.ts: when is it OK to talk to the database? */
const KEY = "pepper-every";
const OPEN = 2 * 60_000; // each time slot is open this long
const listeners = new Set<() => void>();
let every: number | null = null;

/** Minutes between shared time slots; 0 = no need to wait. The server says which, on every answer. */
export function getEvery(): number {
  if (every !== null) return every;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    every = v && Date.now() - v.at < 24 * 3_600_000 && [15, 30, 60].includes(v.every) ? (v.every as number) : 0;
  } catch { every = 0; }
  return every;
}

export function hearEvery(n: unknown) {
  if (typeof n !== "number") return;
  const changed = n !== getEvery();
  every = n;
  try {
    if (n) localStorage.setItem(KEY, JSON.stringify({ every: n, at: Date.now() }));
    else localStorage.removeItem(KEY);
  } catch { /* blocked: it lasts until this page closes */ }
  if (changed) listeners.forEach((f) => f());
}

export function onEvery(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; }

/** When the next time slot opens. */
export const nextSlot = (now = Date.now()) => { const p = getEvery() * 60_000; return p ? Math.ceil(now / p) * p : now; };
/** Milliseconds until the slot after this one. */
export const afterThis = (now = Date.now()) => nextSlot(now + OPEN) - now + 1000 + Math.random() * 40_000;
/** Milliseconds until saving is allowed; 0 = go ahead. Spread out a little so everyone doesn't arrive in the same second. */
export function slotWait(now = Date.now()): number {
  const p = getEvery() * 60_000;
  if (!p || now % p < OPEN) return 0;
  return nextSlot(now) - now + 1000 + Math.random() * 40_000;
}
