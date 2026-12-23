/** Works for weekly practice and end-term practice questions alike. */
export type Gradable = { id: string; type: "mcq" | "msq"; marks: number; answer: string[] };

export type Verdict = "correct" | "wrong" | "unanswered";

/** IITM-style: an MSQ is right only when the exact set of options is picked. */
export function verdict(q: Gradable, answer: unknown): Verdict {
  if (answer === undefined || answer === null || answer === "" || (Array.isArray(answer) && answer.length === 0)) return "unanswered";
  if (q.type === "mcq") return answer === q.answer[0] ? "correct" : "wrong";
  if (!Array.isArray(answer)) return "wrong";
  const a = [...new Set(answer as string[])].sort().join(",");
  return a === [...q.answer].sort().join(",") ? "correct" : "wrong";
}

export function scorePaper(qs: Gradable[], answers: Record<string, unknown>) {
  let autoScore = 0, autoMax = 0, correctCount = 0, wrongCount = 0, unanswered = 0;
  for (const q of qs) {
    autoMax += q.marks;
    const v = verdict(q, answers[q.id]);
    if (v === "correct") { autoScore += q.marks; correctCount++; }
    else if (v === "wrong") wrongCount++;
    else unanswered++;
  }
  return { autoScore, autoMax, correctCount, wrongCount, unanswered };
}
