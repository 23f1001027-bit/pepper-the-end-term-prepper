import type { Claim, TaskKind } from "./types";

/** Safe for the browser: no questions in here. Marks and word limits of each kind of written task, as in the last real paper. */
export const TASKS: Record<TaskKind, { marks: number; words: number; label: string }> = {
  prompt: { marks: 4, words: 200, label: "Write a prompt" },
  context: { marks: 5, words: 60, label: "Choose the context" },
  ask: { marks: 4, words: 400, label: "Ask before building" },
  rubric: { marks: 4, words: 400, label: "Write checks" },
  risk: { marks: 5, words: 100, label: "Judge the risk" },
  audit: { marks: 5, words: 120, label: "Pick what to check" },
  edit: { marks: 5, words: 90, label: "Make one edit" },
  valid: { marks: 4, words: 30, label: "Find what’s valid" },
  trace: { marks: 5, words: 30, label: "Read the trace" },
};
export const TASK_ORDER = Object.keys(TASKS) as TaskKind[];

/** Well tested, so probably right. */
export const isLow = (c: Claim) => c.chance[1] <= 15;
/** Shaky evidence and serious harm: worth checking by hand. */
export const isPriority = (c: Claim) => c.chance[0] >= 25 && c.harm[0] >= 4;
