import type { PracticeQuestion } from "@/content/types";

export type Verdict = "correct" | "wrong" | "unanswered" | "self";

/** Objective scoring, IITM-style: MSQ must match exactly; numeric within tolerance. */
export function verdict(q: PracticeQuestion, answer: unknown): Verdict {
  if (q.type === "subjective") return "self";
  if (answer === undefined || answer === null || answer === "" || (Array.isArray(answer) && answer.length === 0)) return "unanswered";
  if (q.type === "mcq") return answer === q.answer[0] ? "correct" : "wrong";
  if (q.type === "msq") {
    if (!Array.isArray(answer)) return "wrong";
    const a = [...new Set(answer as string[])].sort().join(",");
    return a === [...q.answer].sort().join(",") ? "correct" : "wrong";
  }
  const n = parseNumeric(String(answer));
  if (n === null) return "wrong";
  return Math.abs(n - q.answer) <= q.tolerance + 1e-12 ? "correct" : "wrong";
}

export function parseNumeric(s: string): number | null {
  const t = s.replace(/[,\s]/g, "");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function scorePaper(qs: PracticeQuestion[], answers: Record<string, unknown>) {
  let autoScore = 0, autoMax = 0, correctCount = 0, wrongCount = 0, unanswered = 0;
  for (const q of qs) {
    if (q.type === "subjective") continue;
    autoMax += q.marks;
    const v = verdict(q, answers[q.id]);
    if (v === "correct") { autoScore += q.marks; correctCount++; }
    else if (v === "wrong") wrongCount++;
    else unanswered++;
  }
  const selfMax = qs.filter((q) => q.type === "subjective").reduce((s, q) => s + q.marks, 0);
  return { autoScore, autoMax, correctCount, wrongCount, unanswered, selfMax };
}

/** Subjective self-score: share of rubric points you honestly ticked, rounded to 0.5. */
export function selfScore(marks: number, ticks: boolean[] | undefined, rubricLen: number) {
  if (!ticks || !rubricLen) return 0;
  const got = ticks.filter(Boolean).length;
  return Math.round((marks * got / rubricLen) * 2) / 2;
}
