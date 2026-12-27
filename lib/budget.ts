/**
 * Keeping the free database alive. Neon's free plan pauses a database once it has used 100 compute
 * hours or sent 5 GB in a month. What costs compute isn't how much is saved but how long the database is awake: any
 * query keeps it up for 5 more minutes. lib/db.ts counts both; this decides how careful Pepper has to be.
 */
export const COMPUTE_SIZE = 0.25; // of a compute unit: Neon's smallest size, and what this project should be capped at
export const SENT_LIMIT = 5e9;
/** The busy stretch: this month's allowance has to last past the exam. After it, saves stay grouped on the free plan. */
export const BUSY_UNTIL = Date.parse("2027-01-11T07:40:00Z");
const KEEP_BACK = 0.08; // never plan to use the last 8%: the count is an estimate

export const computeHours = (awakeSeconds: number) => (awakeSeconds / 3600) * COMPUTE_SIZE;

/** What the free plan gives each month. A bigger PEPPER_COMPUTE_LIMIT means the plan was upgraded. */
export const FREE_LIMIT = 100;
/** The usual gap between save times on the free plan, planned for about 800 students. */
export const USUAL = 30;

/**
 * Everyone's saves go out together every N minutes, and the database sleeps in between: awake about 7 minutes in every
 * 30 (or 60) instead of all the time. 0 = save as you go, which only happens on a paid plan.
 */
export function saverEvery(used: { awakeSeconds: number; sent: number }, limit = FREE_LIMIT, now = Date.now()): 0 | 30 | 60 {
  const hours = Math.max(0, BUSY_UNTIL - now) / 3_600_000;
  const left = limit * (1 - KEEP_BACK) - computeHours(used.awakeSeconds);
  if (used.sent > SENT_LIMIT * 0.9) return 60;
  if (!hours) return limit > FREE_LIMIT ? 0 : left < limit * 0.1 ? 60 : USUAL;
  // Enough left to stay awake the whole time.
  if (left >= hours * COMPUTE_SIZE) return limit > FREE_LIMIT && used.sent < SENT_LIMIT * 0.75 ? 0 : USUAL;
  // Things that can't wait (new sign-ins, "save now") wake it too, so this leaves room for being awake 45% of the time.
  return left < hours * COMPUTE_SIZE * 0.45 ? 60 : USUAL;
}
