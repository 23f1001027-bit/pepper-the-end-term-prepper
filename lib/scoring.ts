/** Works for weekly practice and end-term practice questions alike. */
export type Gradable = { id: string; type: "mcq" | "msq"; marks: number; answer: string[] };

export type Verdict = "correct" | "partial" | "wrong" | "unanswered";

/** Marks to two decimals, without floating-point dust. */
export const tidy = (n: number) => Math.round(n * 100) / 100;

/**
 * Marks for a question with several right answers. Each right pick earns an equal share.
 * One wrong pick means zero, so ticking everything never pays. Where the question fixes how many to list
 * (`fixed`), leaving one out isn't an option, so there a wrong pick cancels one right pick instead.
 */
export function credit(marks: number, answer: string[], picked: string[], fixed = false) {
  const mine = [...new Set(picked)], hit = mine.filter((x) => answer.includes(x)).length, miss = mine.length - hit;
  return tidy((marks * Math.max(0, fixed ? hit - miss : miss ? 0 : hit)) / answer.length);
}

/** What one answer earned. */
export function earned(q: Gradable, answer: unknown): number {
  if (q.type === "mcq") return answer === q.answer[0] ? q.marks : 0;
  return Array.isArray(answer) ? credit(q.marks, q.answer, answer as string[]) : 0;
}

export function verdict(q: Gradable, answer: unknown): Verdict {
  if (answer === undefined || answer === null || answer === "" || (Array.isArray(answer) && answer.length === 0)) return "unanswered";
  const got = earned(q, answer);
  return got === q.marks ? "correct" : got > 0 ? "partial" : "wrong";
}

export function scorePaper(qs: Gradable[], answers: Record<string, unknown>) {
  let autoScore = 0, autoMax = 0, correctCount = 0, partialCount = 0, wrongCount = 0, unanswered = 0;
  for (const q of qs) {
    autoMax += q.marks;
    autoScore += earned(q, answers[q.id]);
    const v = verdict(q, answers[q.id]);
    if (v === "correct") correctCount++;
    else if (v === "partial") partialCount++;
    else if (v === "wrong") wrongCount++;
    else unanswered++;
  }
  return { autoScore: tidy(autoScore), autoMax, correctCount, partialCount, wrongCount, unanswered };
}
