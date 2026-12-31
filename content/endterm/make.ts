import type { Rich, Source } from "../types";
import type { ETQuestion } from "./types";

type Opt = [text: Rich, why: Rich, correct?: true];
type Q = { id: string; at: `${string}/${string}`; /** Like the last real paper: 1 for an MCQ, 2 for an MSQ, and one MSQ worth 3. */ marks?: 3; topic: string; stem: Rich[]; code?: string; opts: Opt[]; takeaway: Rich; sources: Source[] };

/** Same order on every build and every device, but not the order they were written in. */
function shuffled<T>(list: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ i;
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const make = (type: "mcq" | "msq") => ({ at, opts, marks, ...q }: Q): ETQuestion => {
  const [week, concept] = at.split("/");
  const order = shuffled(opts, q.id);
  if (type === "mcq") {
    // Spread the right answer evenly over A to D across a paper.
    const slot = "BDACCABD"[Number(q.id.slice(3)) % 8], want = slot.charCodeAt(0) - 65, at = order.findIndex((o) => o[2]);
    [order[want], order[at]] = [order[at], order[want]];
  }
  const letters = order.map(([text, why, correct], i) => ({ id: "ABCDE"[i], text, why, correct }));
  return {
    ...q, type, marks: marks ?? (type === "mcq" ? 1 : 2), week, concept,
    options: letters.map(({ id, text, why }) => ({ id, text, why })),
    answer: letters.filter((o) => o.correct).map((o) => o.id),
  };
};
/** One right answer. */
export const mcq = make("mcq");
/** One or more right answers; partial marks if nothing wrong is picked. */
export const msq = make("msq");
