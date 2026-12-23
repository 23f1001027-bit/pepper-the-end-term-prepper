/**
 * Keeping the free database alive until the exam. Neon's free plan pauses a database once it has used 100 compute
 * hours or sent 5 GB in a month. What costs compute isn't how much is saved but how long the database is awake: any
 * query keeps it up for 5 more minutes. lib/db.ts counts both; this decides how careful Pepper has to be.
 */
export const COMPUTE_SIZE = 0.25; // of a compute unit: Neon's smallest size, and what this project should be capped at
export const SENT_LIMIT = 5e9;
/** Pepper shuts down at 1:10 PM IST on this day; the database has to last until then. */
export const LAST_MOMENT = Date.parse("2027-01-11T07:40:00Z");
/** Until midnight IST before this day, saves are always grouped. After that they're instant again if there's enough left. */
export const LAST_STRETCH = Date.parse("2027-01-08T00:00:00+05:30");
const KEEP_BACK = 0.08; // never plan to use the last 8%: the count is an estimate

export const computeHours = (awakeSeconds: number) => (awakeSeconds / 3600) * COMPUTE_SIZE;

/**
 * 0 = save as you go, which only happens in the last days before the exam. Otherwise everyone's saves go out together every N minutes, and the database sleeps in between:
 * awake about 7 minutes in every 15 (or 30, or 60) instead of all the time.
 */
export function saverEvery(used: { awakeSeconds: number; sent: number }, limit = 100, now = Date.now()): 0 | 15 | 30 | 60 {
  const hours = Math.max(0, LAST_MOMENT - now) / 3_600_000;
  if (!hours) return 0;
  const left = limit * (1 - KEEP_BACK) - computeHours(used.awakeSeconds);
  if (used.sent > SENT_LIMIT * 0.9) return 60;
  // Cost per hour of being awake 100% / 50% / 27% of the time. The first line is "can't run out, whatever happens".
  const usual = now < LAST_STRETCH ? 15 : 0;
  if (left >= hours * COMPUTE_SIZE) return used.sent > SENT_LIMIT * 0.75 ? 15 : usual;
  if (left < hours * COMPUTE_SIZE * 0.27) return 60;
  if (left < hours * COMPUTE_SIZE * 0.45) return 30;
  if (left < hours * COMPUTE_SIZE * 0.52 || used.sent > SENT_LIMIT * 0.75) return 15;
  return usual;
}
