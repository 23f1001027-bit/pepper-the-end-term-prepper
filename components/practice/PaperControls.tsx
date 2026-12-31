"use client";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePepper } from "../PepperProvider";
import { K, hasAnswer } from "@/lib/progress";
import { scorePaper } from "@/lib/scoring";
import type { PaperState } from "./paper";
import type { PracticeQuestion } from "@/content/types";

export function usePaper(slug: string, questions: PracticeQuestion[]) {
  const { progress, setProgress, clearProgress } = usePepper();
  const paper = (progress[K.paper(slug)]?.value ?? {}) as PaperState;
  const answers = Object.fromEntries(questions.map((q) => [q.id, progress[K.pq(slug, q.id)]?.value?.answer]));
  // The GA questions joined later. Any that were unanswered at submission stay open and don't count until they're added.
  const extra = paper.submittedAt ? questions.filter((q) => q.section === "ga" && !paper.counted?.includes(q.id)) : [];
  const counted = questions.filter((q) => !extra.includes(q));
  const submit = async () => {
    const mine = questions.filter((q) => q.section !== "ga" || hasAnswer(answers[q.id]));
    const s = scorePaper(mine, answers);
    const share = (got = 0, max = 0) => (max ? got / max : 0);
    const best = Math.max(paper.best ?? 0, share(paper.autoScore, paper.autoMax), share(s.autoScore, s.autoMax));
    await setProgress(K.paper(slug), { ...paper, submittedAt: new Date().toISOString(), autoScore: s.autoScore, autoMax: s.autoMax, correctCount: s.correctCount, best, partial: true, counted: mine.filter((q) => q.section === "ga").map((q) => q.id) });
  };
  const reset = async () => {
    await clearProgress({ prefix: `pq:${slug}:` });
    await clearProgress({ keys: [K.paper(slug)] });
  };
  const start = async () => {
    if (!paper.startedAt) await setProgress(K.paper(slug), { ...paper, startedAt: new Date().toISOString() });
  };
  return { paper, answers, submit, reset, start, extra, counted };
}

export function PaperControls({ slug, questions, compact = false, onAnswers = false }: { slug: string; questions: PracticeQuestion[]; compact?: boolean; onAnswers?: boolean }) {
  const router = useRouter();
  const { paper, answers, submit, reset, extra } = usePaper(slug, questions);
  const [confirm, setConfirm] = useState<null | "submit" | "reset">(null);
  const unanswered = questions.filter((q) => {
    const a = answers[q.id];
    return a === undefined || a === "" || (Array.isArray(a) && !a.length);
  }).length;

  const todo = extra.filter((q) => !hasAnswer(answers[q.id])), ready = extra.length - todo.length;

  if (paper.submittedAt) {
    return (
      <div className={`paper-ctl ${compact ? "compact" : ""}`}>
        {!onAnswers && <Link href={`/w/${slug}/practice/answers`} className="btn yellow">See answers & score →</Link>}
        {todo.length > 0 && <Link className="btn green sm" href={`/w/${slug}/practice/${questions.indexOf(todo[0]) + 1}`}>Try {todo.length === 1 ? "the last GA question" : `${todo.length} GA questions`} →</Link>}
        {ready > 0 && <button className="btn pink sm" onClick={async () => { await submit(); router.push(`/w/${slug}/practice/answers`); }}>Add {ready === 1 ? "1 new answer" : `${ready} new answers`} to my score</button>}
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
