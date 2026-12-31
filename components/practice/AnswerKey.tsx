"use client";
import Link from "@/components/Link";
import { useState } from "react";
import { usePepper } from "../PepperProvider";
import { Rich, RichP } from "../Rich";
import type { PracticeQuestion, Source } from "@/content/types";
import { Sources } from "../Sources";
import { SaveNudge } from "../SaveNudge";
import { earned, scorePaper, tidy, verdict, type Verdict } from "@/lib/scoring";
import { FixLinks, GROUPS, PickTag, picked } from "./Picked";
import { PaperControls, usePaper } from "./PaperControls";
import { SECTION_LABEL, TYPE_LABEL } from "./paper";

const V: Record<Verdict, { label: string; cls: string }> = {
  correct: { label: "Correct", cls: "green" },
  partial: { label: "Partly right", cls: "yellow" },
  wrong: { label: "Wrong", cls: "red" },
  unanswered: { label: "Not answered", cls: "outline" },
};

export function AnswerKey({ slug, questions: all, sources, gaTitles }: { slug: string; questions: PracticeQuestion[]; sources: Record<string, Source[]>; gaTitles: Record<string, string> }) {
  const { loaded } = usePepper();
  const { paper, answers, extra, counted: qs } = usePaper(slug, all);
  const [peek, setPeek] = useState(false);
  const submitted = !!paper.submittedAt;

  if (!loaded) return <div className="card"><p className="faint">Loading your paper…</p></div>;

  if (!submitted && !peek) {
    return (
      <div className="card hard sealed">
        <span className="stamp">SEALED</span>
        <h2 className="display" style={{ fontSize: "1.5rem" }}>Submit first, then peek.</h2>
        <p className="muted">The answer key unlocks once you submit — that’s how the real exam feels. You can always retake afterwards.</p>
        <div className="row">
          <Link className="btn ghost" href={`/w/${slug}/practice`}>Back to the paper</Link>
          <PaperControls slug={slug} questions={all} compact />
          <button className="linkbtn" onClick={() => setPeek(true)}>just show me (no score)</button>
        </div>
      </div>
    );
  }

  const s = scorePaper(qs, answers);
  const pct = s.autoMax ? s.autoScore / s.autoMax : 0;

  // Breakdown by section
  const sections = new Map<string, { got: number; max: number }>();
  for (const q of qs) {
    const t = SECTION_LABEL[q.section];
    const e = sections.get(t) ?? { got: 0, max: 0 };
    e.max += q.marks;
    e.got = tidy(e.got + earned(q, answers[q.id]));
    sections.set(t, e);
  }

  const row = (q: PracticeQuestion, i: number) => {
          const a = answers[q.id];
          const v = verdict(q, a);
          return (
            <li key={q.id} id={q.id} className={`ans ${submitted ? v : ""}`}>
              <div className="ans-head">
                <span className="pixel">Q{String(i + 1).padStart(2, "0")}</span>
                <span className={`tag section-${q.section}`}>{SECTION_LABEL[q.section]}</span>
                <span className={`tag type-${q.type}`}>{TYPE_LABEL[q.type].short}</span>
                <span className="tag outline">{q.marks} mk</span>
                {submitted && <span className={`tag ${V[v].cls}`} style={{ marginLeft: "auto" }}>{V[v].label}{v === "partial" && ` · ${earned(q, a)}/${q.marks}`}</span>}
              </div>
              <div className="ans-stem"><RichP items={q.stem} /></div>
              <ul className="ans-opts">
                {q.options.map((o) => {
                  const right = q.answer.includes(o.id);
                  const mine = q.type === "mcq" ? a === o.id : Array.isArray(a) && (a as string[]).includes(o.id);
                  const st = picked(right, mine, submitted && v !== "unanswered");
                  return (
                    <li key={o.id} className={st ? `pk pk-${st}` : ""}>
                      <span className="opt-mark">{o.id}</span>
                      <span><Rich text={o.text} /></span>
                      <span className="ans-flags"><PickTag state={st} /></span>
                    </li>
                  );
                })}
              </ul>

              <div className="ans-why">
                <div className="eyebrow">Why</div>
                <RichP items={q.explanation} />
                <Sources items={sources[q.id] ?? []} />
                {q.relatedGA?.length ? (
                  <p className="faint" style={{ fontSize: ".85rem" }}>
                    Reflect on: {q.relatedGA.map((g, gi) => (
                      <span key={g}>{gi ? ", " : ""}<Link href={`/reflections/${slug}/${g}`}>{gaTitles[g] ?? g}</Link></span>
                    ))}
                  </p>
                ) : null}
              </div>
            </li>
          );
  };

  return (
    <div className="answers">
      <SaveNudge what="answers" />
      {submitted ? (
        <div className="scorecard">
          <div className="score-big">
            <span className="eyebrow">Your score</span>
            <span className="pixel score-num">{s.autoScore}<span className="faint">/{s.autoMax}</span></span>
            <div className="hud-bar" style={{ ["--p" as string]: `${pct * 100}%`, ["--c" as string]: pct >= 0.8 ? "var(--green)" : pct >= 0.5 ? "var(--yellow)" : "var(--red)" }} />
            <span className="hand" style={{ fontSize: "1.3rem" }}>
              {pct >= 0.9 ? "Carolina Reaper energy. 🔥" : pct >= 0.75 ? "Spicy! Read the misses below and you’re set." : pct >= 0.5 ? "Good base. The explanations below fill the gaps." : "That’s what practice is for. Read the explanations below — they’re short."}
            </span>
          </div>
          <div className="score-parts">
            <div><span className="pixel">{s.correctCount}</span><span>correct</span></div>
            {s.partialCount > 0 && <div><span className="pixel">{s.partialCount}</span><span>partly</span></div>}
            <div><span className="pixel">{s.wrongCount}</span><span>wrong</span></div>
            <div><span className="pixel">{s.unanswered}</span><span>skipped</span></div>
          </div>
          {extra.length > 0 && <p className="callout yellow" style={{ gridColumn: "1 / -1" }}><strong>{extra.length === 1 ? "One question" : `${extra.length} questions`} from the GA</strong> {extra.length === 1 ? "isn’t" : "aren’t"} part of this score yet. Answer {extra.length === 1 ? "it" : "them"} whenever you like, then add {extra.length === 1 ? "it" : "them"}.</p>}
          <div style={{ gridColumn: "1 / -1" }}><FixLinks items={qs.map((q, i) => ({ id: q.id, n: i + 1, v: verdict(q, answers[q.id]) })).filter((x) => x.v === "wrong" || x.v === "partial").map((x) => ({ ...x, partial: x.v === "partial" }))} /></div>
          <div className="topic-bars">
            {[...sections.entries()].map(([t, e]) => (
              <div key={t} className="topic-bar">
                <span>{t}</span>
                <div className="hud-bar sm" style={{ ["--p" as string]: `${(e.got / e.max) * 100}%`, ["--c" as string]: "var(--blue)" }} />
                <span className="mono faint">{e.got}/{e.max}</span>
              </div>
            ))}
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <PaperControls slug={slug} questions={all} onAnswers />
          </div>
          <p className="faint" style={{ fontSize: ".82rem", marginTop: 10 }}>
            No negative marking here (I don’t know this term’s rule). In an MSQ, each right option earns a share of the marks, but one wrong pick means zero. The real exam may do it differently.
          </p>
        </div>
      ) : (
        <div className="callout yellow">You’re peeking without submitting — no score recorded. <Link href={`/w/${slug}/practice`}>Back to the paper</Link></div>
      )}

      <div className="callout red strong-disclaimer" style={{ margin: "22px 0" }}>
        These answers were written by Claude, an AI, and haven’t been checked by the course team or any expert. If you disagree with one, <strong>verify it yourself</strong> — docs,
        a terminal, a textbook. Found a mistake? Leave a public note on that GA question so classmates see it.
      </div>

      {submitted ? GROUPS.map((g) => {
        const mine = qs.map((q, i) => ({ q, i })).filter(({ q }) => g.has.includes(verdict(q, answers[q.id])));
        return mine.length > 0 && (
          <section key={g.id} className={`ansgroup ${g.id}`}>
            <h2 className="display">{g.title} <span className="faint">{mine.length}</span></h2>
            <ol className="anslist">{mine.map(({ q, i }) => row(q, i))}</ol>
          </section>
        );
      }) : <ol className="anslist">{qs.map(row)}</ol>}
    </div>
  );
}
