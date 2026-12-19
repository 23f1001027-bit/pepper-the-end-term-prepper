import type { PracticeQuestion } from "@/content/types";

export const TYPE_LABEL: Record<PracticeQuestion["type"], { short: string; long: string }> = {
  mcq: { short: "MCQ", long: "Multiple choice — exactly one option is correct." },
  msq: { short: "MSQ", long: "Multiple select — one or more options are correct. Marks only for the exact set (no partial credit)." },
  numeric: { short: "NUM", long: "Numeric answer — type a number." },
  subjective: { short: "WRITTEN", long: "Written answer — short, precise, keyword-rich. You’ll self-grade against a rubric." },
};

/** Roughly the last end-term's pace: 90 minutes for 39 marks. */
export const minutesFor = (marks: number) => Math.round((marks * 90) / 39 / 5) * 5;

export type PaperState = { startedAt?: string; submittedAt?: string; autoScore?: number; autoMax?: number; correctCount?: number; self?: Record<string, boolean[]> };
