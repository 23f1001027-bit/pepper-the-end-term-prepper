import type { PracticeQuestion, Rich } from "./types";

/** [topic, the idea(s) it tests, question, right answer(s), wrong answers, why, GA questions it relates to] */
type Row = [topic: string, concepts: string, stem: Rich, right: Rich[], wrong: Rich[], why: Rich, related?: string];

/** Where each right answer lands, so that no letter is a safer guess than another. */
const SLOTS = ["CADB", "BDCA", "DBAC", "ACBD"];

/**
 * The "From the GA" part of a weekly paper. More than one right answer makes it an MSQ.
 * Add new rows at the end only: saved answers belong to the ids (g01, g02…) and to the letters.
 */
export const fromTheGA = (week: number, rows: Row[]): PracticeQuestion[] => rows.map(([topic, concepts, stem, right, wrong, why, related], i) => {
  const n = right.length + wrong.length, many = right.length > 1;
  const slot = (k: number) => (many ? (week + i + k * 2) % n : SLOTS[week % 4].charCodeAt(i % 4) - 65);
  const options: (string | undefined)[] = Array(n).fill(undefined);
  const answer: string[] = [];
  right.forEach((t, k) => { let at = slot(k); while (options[at] !== undefined) at = (at + 1) % n; options[at] = t; answer.push("ABCDE"[at]); });
  const rest = [...wrong];
  const base = {
    id: `g${String(i + 1).padStart(2, "0")}`, section: "ga" as const, marks: many ? 2 : 1, topic, concepts: concepts.split(" "), stem: [stem],
    options: options.map((t, k) => ({ id: "ABCDE"[k], text: t ?? rest.shift()! })), explanation: [why], relatedGA: related?.split(" "),
  };
  return many ? { ...base, type: "msq", answer: answer.sort() } : { ...base, type: "mcq", answer: [answer[0]] };
});
