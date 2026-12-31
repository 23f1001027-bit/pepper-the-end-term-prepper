import type { Rich, Source } from "../types";

export type ETOption = { id: string; text: Rich; /** Why this option is right, or why it is not. */ why: Rich };
export type ETQuestion = {
  id: string;
  type: "mcq" | "msq";
  marks: number;
  /** Which week and explainer idea it draws on. */
  week: string;
  concept: string;
  topic: string;
  stem: Rich[];
  code?: string;
  options: ETOption[];
  answer: string[];
  /** The idea in one or two lines. */
  takeaway: Rich;
  sources: Source[];
};
/** One situation, followed by a few questions about it. */
export type ETCase = { id: string; title: string; setup: Rich[]; questions: ETQuestion[] };
/** A piece of a written question or its answer: text, a list, a table, lettered cards, or something shown exactly as typed. */
export type Block = Rich | { list: Rich[] } | { table: { head: string[]; rows: Rich[][] } } | { cards: { id: string; title?: string; text: Rich }[] } | { code: string };
/** The nine kinds of task in the written part of the last real paper, in its order. */
export type TaskKind = "prompt" | "context" | "ask" | "rubric" | "risk" | "audit" | "edit" | "valid" | "trace";
/** One claim in an AI's report, with the range of answers that make sense: chance of being wrong (%), and harm (1 to 5). */
export type Claim = { id: string; text: Rich; chance: [number, number]; harm: [number, number]; why: Rich };
/** A text the student's prompt has never seen, and what a good prompt gets back for it. */
export type PromptCase = { input: string; expect: Record<string, (string | number | null)[]>; why: Rich };
/** What Pepper knows about a question, so that it can comment on an answer (lib/feedback.ts). */
export type Check = {
  prompt?: { hole: string; keys: string[]; labels: Record<string, string[]>; unsure?: string; quote?: string; cases: PromptCase[] };
  cards?: { id: string; best: boolean; why: Rich }[];
  claims?: Claim[];
  /** The text to edit, the part that holds the decision, and what a good replacement mentions. */
  edit?: { text: string; decision: string; facts: { re: string; miss: Rich }[] };
  rubric?: { figures: string[]; facts: { re: string; miss: Rich }[] };
  ask?: { trap?: { re: string; miss: Rich } };
};
/** A question with a text box. With `answer`, the box takes option letters and marks itself; otherwise the student ticks off `points`. */
export type ETWritten = {
  id: string;
  type: "text";
  kind: TaskKind;
  marks: number;
  week: string;
  concept: string;
  topic: string;
  /** Word limit. */
  words: number;
  /** The situation, then what to do. */
  setup: Block[];
  task: Block[];
  options?: ETOption[];
  answer?: string[];
  /** One answer that would do well, within the word limit. */
  model?: Block[];
  /** Why it works, or something to try your own answer on. */
  notes?: Block[];
  points?: { m: number; text: Rich }[];
  check?: Check;
  takeaway: Rich;
  sources: Source[];
};
export type ETItem = ETQuestion | ETWritten;
export type ETPaper = { slug: string; n: number; title: string; blurb: string; color: string; cases: ETCase[]; written: ETWritten[] };
