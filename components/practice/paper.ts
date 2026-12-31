import type { PracticeQuestion } from "@/content/types";

export const TYPE_LABEL: Record<PracticeQuestion["type"], { short: string; long: string }> = {
  mcq: { short: "MCQ", long: "Pick one answer." },
  msq: { short: "MSQ", long: "Pick every answer that is right — could be one, could be several. Each right one earns a share of the marks, but one wrong pick means zero." },
};

export const SECTION_LABEL: Record<PracticeQuestion["section"], string> = {
  "warm-up": "Warm-up",
  exam: "Exam-style",
  ga: "From the GA",
};

/** Roughly the last end-term's pace: 90 minutes for 39 marks. */
export const minutesFor = (marks: number) => Math.max(5, Math.round((marks * 90) / 39 / 5) * 5);

export type PaperState = { startedAt?: string; submittedAt?: string; autoScore?: number; autoMax?: number; correctCount?: number;
  /** Best share of marks so far (0 to 1), so answering questions added later can't undo it. */
  best?: number;
  /** Scored with partial marks for MSQs. Papers from before that are brought up to date (lib/rescore.ts). */
  partial?: boolean;
  /** The GA questions that are part of the score. The rest were left open, and can be added later. */
  counted?: string[] };
