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
export type ETPaper = { slug: string; n: number; title: string; blurb: string; color: string; cases: ETCase[] };
