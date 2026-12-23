"use client";
import Link from "@/components/Link";
import { useMemo, useState } from "react";
import { usePepper } from "../PepperProvider";
import { SaveNudge } from "../SaveNudge";
import { BKToggle } from "../practice/BrokenKeyboard";
import { MINUTES } from "@/content/endterm/meta";
import type { ETPaper } from "@/content/endterm/types";
import { useAttempt, type Mode } from "./attempt";
import { AIDisclaimer } from "./Disclaimer";
import { Exam } from "./Exam";
import { Results } from "./Results";
import { Rules } from "./Rules";

const MODES: { id: Mode; title: string; sub: string; points: string[] }[] = [
  { id: "practice", title: "Practice mode", sub: "no clock", points: ["Check each answer as you go", "See the reasons right away", "Stop and come back any time"] },
  { id: "exam", title: "Timed exam", sub: `${MINUTES} minutes`, points: ["Like the real portal", "Answers and reasons at the end", "Submits itself at zero"] },
];

export function EndTermPaper({ paper }: { paper: ETPaper }) {
  const qs = useMemo(() => paper.cases.flatMap((c) => c.questions), [paper]);
  const { loaded } = usePepper();
  const { value, cur, start, patch, submit, reset } = useAttempt(paper.slug, qs);
  const [mode, setMode] = useState<Mode>("practice");

  if (loaded && cur && !cur.submittedAt) return <Exam paper={paper} qs={qs} cur={cur} patch={patch} submit={submit} />;
  if (loaded && cur) return <Results paper={paper} qs={qs} cur={cur} value={value} onRetake={() => { reset(); window.scrollTo({ top: 0, behavior: "instant" }); }} />;

  const marks = qs.reduce((s, q) => s + q.marks, 0);
  return (
    <div className="wrap et-intro">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/end-term">End-term practice</Link><span className="sep">/</span><span>Paper {paper.n}</span></nav>
      <h1 className="serif">{paper.title}</h1>
      <p className="muted et-lead">{paper.blurb}</p>
      <div className="et-facts">
        <span><b>{qs.length}</b> questions</span><span><b>{marks}</b> marks</span><span><b>{qs.filter((q) => q.type === "mcq").length}</b> MCQ</span><span><b>{qs.filter((q) => q.type === "msq").length}</b> MSQ</span><span><b>{paper.cases.length}</b> situations</span>
      </div>
      <AIDisclaimer />
      <SaveNudge what="answers" />

      <h2 className="serif">How do you want to take it?</h2>
      <div className="et-modes" role="radiogroup" aria-label="Mode">
        {MODES.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className={`et-mode ${m.id}`} onClick={() => setMode(m.id)}>
            <span className="et-mode-dot" aria-hidden /><strong className="serif">{m.title}</strong><small>{m.sub}</small>
            <ul>{m.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </button>
        ))}
      </div>
      <div className="et-bk">
        <BKToggle compact />
        <p className="faint">Rehearse with a keyboard that doesn’t work: no shortcuts, and the rough sheet takes only the on-screen keyboard. It works in both modes.</p>
      </div>

      <h2 className="serif">Before you start</h2>
      <Rules mode={mode} />
      <div className="et-go">
        <button type="button" className="btn yellow lg" disabled={!loaded} onClick={() => start(mode)}>{mode === "exam" ? `Start the ${MINUTES}-minute exam` : "Start practising"} →</button>
        <Link href="/end-term" className="btn ghost">Not now</Link>
      </div>
    </div>
  );
}
