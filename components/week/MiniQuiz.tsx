"use client";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";
import { Rich } from "../Rich";
import type { MiniQuiz as MQ } from "@/content/types";

export function MiniQuiz({ week, quiz, n }: { week: string; quiz: MQ; n: number }) {
  const { progress, setProgress, clearProgress } = usePepper();
  const key = K.quiz(week, quiz.id);
  const saved = progress[key]?.value as { choice: number; correct: boolean } | undefined;
  const choose = (i: number) => {
    if (saved) return;
    setProgress(key, { choice: i, correct: i === quiz.answer });
  };
  return (
    <div className={`mq ${saved ? (saved.correct ? "right" : "wrong") : ""}`}>
      <div className="mq-head">
        <span className="tag ink">QUICK CHECK {n}</span>
        {saved && <span className={`mq-result mono ${saved.correct ? "ok" : "no"}`}>{saved.correct ? "+10 XP · nailed it" : "+2 XP for trying"}</span>}
      </div>
      <p className="mq-q"><Rich text={quiz.q} /></p>
      <div className="mq-opts">
        {quiz.options.map((o, i) => {
          const state = saved ? (i === quiz.answer ? "correct" : i === saved.choice ? "chosen" : "") : "";
          return (
            <button key={i} className={`mq-opt ${state}`} onClick={() => choose(i)} disabled={!!saved} aria-pressed={saved?.choice === i}>
              <span className="mq-letter mono">{String.fromCharCode(65 + i)}</span>
              <span><Rich text={o} /></span>
            </button>
          );
        })}
      </div>
      {saved && (
        <div className="mq-why">
          <strong>{saved.correct ? "Yes! " : "Not quite. "}</strong><Rich text={quiz.why} />
          <button className="linkbtn" style={{ marginLeft: 10 }} onClick={() => clearProgress({ keys: [key] })}>try again</button>
        </div>
      )}
    </div>
  );
}
