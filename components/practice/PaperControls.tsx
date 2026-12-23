"use client";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";
import { scorePaper } from "@/lib/scoring";
import type { PaperState } from "./paper";
import type { PracticeQuestion } from "@/content/types";

export function usePaper(slug: string, questions: PracticeQuestion[]) {
  const { progress, setProgress, clearProgress } = usePepper();
  const paper = (progress[K.paper(slug)]?.value ?? {}) as PaperState;
  const answers = Object.fromEntries(questions.map((q) => [q.id, progress[K.pq(slug, q.id)]?.value?.answer]));
  const submit = async () => {
    const s = scorePaper(questions, answers);
    await setProgress(K.paper(slug), { ...paper, submittedAt: new Date().toISOString(), autoScore: s.autoScore, autoMax: s.autoMax, correctCount: s.correctCount });
  };
  const reset = async () => {
    await clearProgress({ prefix: `pq:${slug}:` });
    await clearProgress({ keys: [K.paper(slug)] });
  };
  const start = async () => {
    if (!paper.startedAt) await setProgress(K.paper(slug), { ...paper, startedAt: new Date().toISOString() });
  };
  return { paper, answers, submit, reset, start };
}

export function PaperControls({ slug, questions, compact = false, onAnswers = false }: { slug: string; questions: PracticeQuestion[]; compact?: boolean; onAnswers?: boolean }) {
  const router = useRouter();
  const { paper, answers, submit, reset } = usePaper(slug, questions);
  const [confirm, setConfirm] = useState<null | "submit" | "reset">(null);
  const unanswered = questions.filter((q) => {
    const a = answers[q.id];
    return a === undefined || a === "" || (Array.isArray(a) && !a.length);
  }).length;

  if (paper.submittedAt) {
    return (
      <div className={`paper-ctl ${compact ? "compact" : ""}`}>
        {!onAnswers && <Link href={`/w/${slug}/practice/answers`} className="btn yellow">See answers & score →</Link>}
        {confirm === "reset" ? (
          <span className="row">
            <span className="faint">Wipe your answers and retake?</span>
            <button className="btn red sm" onClick={async () => { await reset(); setConfirm(null); router.push(`/w/${slug}/practice/1`); }}>Yes, reset</button>
            <button className="btn ghost sm" onClick={() => setConfirm(null)}>Cancel</button>
          </span>
        ) : (
          <button className="btn ghost sm" onClick={() => setConfirm("reset")}>Retake paper</button>
        )}
      </div>
    );
  }
  return (
    <div className={`paper-ctl ${compact ? "compact" : ""}`}>
      {confirm === "submit" ? (
        <span className="row">
          <span className="faint">{unanswered ? `${unanswered} unanswered. ` : ""}Submit for good?</span>
          <button className="btn red sm" onClick={async () => { await submit(); router.push(`/w/${slug}/practice/answers`); }}>Submit</button>
          <button className="btn ghost sm" onClick={() => setConfirm(null)}>Keep going</button>
        </span>
      ) : (
        <button className="btn red" onClick={() => setConfirm("submit")}>Submit paper</button>
      )}
    </div>
  );
}
