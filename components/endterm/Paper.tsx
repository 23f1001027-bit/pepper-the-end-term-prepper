"use client";
import Link from "@/components/Link";
import { useMemo, useState } from "react";
import { usePepper } from "../PepperProvider";
import { SaveNudge } from "../SaveNudge";
import { BKToggle } from "../practice/BrokenKeyboard";
import { MINI_MINUTES } from "@/content/endterm/meta";
import type { ETPaper } from "@/content/endterm/types";
import { K } from "@/lib/progress";
import { isChoice, itemsOfPart, marksOf, minutesOf, useAttempt, type Mode, type Part } from "./attempt";
import { AIDisclaimer, WrittenDisclaimer } from "./Disclaimer";
import { Exam } from "./Exam";
import { Results } from "./Results";
import { Rules } from "./Rules";

const howLong = (m: number) => (m % 60 === 0 && m > 60 ? `${m / 60} hours` : `${m} minutes`);
const PARTS: { id: Part; title: string }[] = [{ id: "all", title: "The whole paper" }, { id: "mcq", title: "Only MCQs and MSQs" }, { id: "written", title: "Only the written part" }];

/** A full end-term paper, or (mini) a short one with only written questions. */
export function EndTermPaper({ paper, mini = false }: { paper: ETPaper; mini?: boolean }) {
  const { loaded, progress } = usePepper();
  const key = mini ? K.mini(paper.slug) : K.et(paper.slug);
  const sitting = progress[key]?.value?.cur as { part?: Part } | null | undefined;
  const [picked, setPart] = useState<Part>("all");
  const part: Part = mini ? "written" : sitting ? sitting.part ?? "mcq" : picked;
  const qs = useMemo(() => itemsOfPart(paper, part), [paper, part]);
  const { value, cur, start, patch, submit, remark, reset } = useAttempt(key, qs);
  const [mode, setMode] = useState<Mode>("practice");
  const home = mini ? "/prompt-kitchen" : "/end-term", homeName = mini ? "Prompt Kitchen" : "End-term practice", name = `${mini ? "Mini paper" : "Paper"} ${paper.n}`;

  if (loaded && cur && !cur.submittedAt) return <Exam paper={paper} qs={qs} cur={cur} patch={patch} submit={submit} home={home} />;
  if (loaded && cur) return <Results paper={paper} qs={qs} cur={cur} value={value} remark={remark} home={home} homeName={homeName} name={name} onRetake={() => { reset(); window.scrollTo({ top: 0, behavior: "instant" }); }} />;

  const minutes = mini ? MINI_MINUTES : minutesOf(part);
  const modes: { id: Mode; title: string; sub: string; points: string[] }[] = [
    { id: "practice", title: "Practice mode", sub: "no clock", points: [part === "written" ? "Get feedback as you go" : "Check each answer as you go", part === "written" ? "Improve your answer and check again" : "See the reasons right away", "Stop and come back any time"] },
    { id: "exam", title: "Timed exam", sub: howLong(minutes), points: ["Like the real portal", part === "written" ? "Feedback at the end" : "Answers and reasons at the end", "Submits itself at zero"] },
  ];
  const count = (t: "mcq" | "msq") => qs.filter((q) => q.type === t).length;
  const written = qs.length - qs.filter(isChoice).length;
  return (
    <div className="wrap et-intro">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href={home}>{homeName}</Link><span className="sep">/</span><span>{name}</span></nav>
      <h1 className="serif">{paper.title}</h1>
      <p className="muted et-lead">{paper.blurb}</p>
      <div className="et-facts">
        <span><b>{qs.length}</b> questions</span><span><b>{marksOf(qs)}</b> marks</span>
        {part !== "written" && <><span><b>{count("mcq")}</b> MCQ</span><span><b>{count("msq")}</b> MSQ</span></>}
        {written > 0 && !mini && <span><b>{written}</b> written</span>}
      </div>
      <AIDisclaimer />
      {part !== "mcq" && <WrittenDisclaimer />}
      <SaveNudge what="answers" />

      {!mini && (
        <>
          <h2 className="serif">Which part?</h2>
          <div className="et-parts" role="radiogroup" aria-label="Part">
            {PARTS.map((p) => {
              const items = itemsOfPart(paper, p.id);
              return <button key={p.id} type="button" role="radio" aria-checked={part === p.id} onClick={() => setPart(p.id)}><strong>{p.title}</strong><small>{items.length} questions · {marksOf(items)} marks</small></button>;
            })}
          </div>
          {part !== "mcq" && <p className="muted">New to written questions? Do the <Link href="/prompt-kitchen">Prompt Kitchen lessons</Link> first.</p>}
        </>
      )}

      <h2 className="serif">How do you want to take it?</h2>
      <div className="et-modes" role="radiogroup" aria-label="Mode">
        {modes.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className={`et-mode ${m.id}`} onClick={() => setMode(m.id)}>
            <span className="et-mode-dot" aria-hidden /><strong className="serif">{m.title}</strong><small>{m.sub}</small>
            <ul>{m.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </button>
        ))}
      </div>
      <div className="et-bk">
        <BKToggle compact />
        <p className="faint">Rehearse with a keyboard that doesn’t work: no shortcuts, and you can type only with the on-screen keyboard. It works in both modes.</p>
      </div>

      <h2 className="serif">Before you start</h2>
      <Rules mode={mode} qs={qs} minutes={minutes} />
      <div className="et-go">
        <button type="button" className="btn yellow lg" disabled={!loaded} onClick={() => start(mode, qs, part, minutes)}>{mode === "exam" ? `Start the ${minutes}-minute exam` : "Start practising"} →</button>
        <Link href={home} className="btn ghost">Not now</Link>
      </div>
    </div>
  );
}
