"use client";
import Link from "next/link";
import { useState } from "react";
import { usePepper } from "../PepperProvider";
import { Rich, RichP } from "../Rich";
import { CONTENT } from "@/content/registry";
import { K } from "@/lib/progress";
import { scorePaper, selfScore, verdict, type Verdict } from "@/lib/scoring";
import { PaperControls, usePaper } from "./PaperControls";
import { TYPE_LABEL } from "./paper";

const V: Record<Verdict, { label: string; cls: string }> = {
  correct: { label: "Correct", cls: "green" },
  wrong: { label: "Wrong", cls: "red" },
  unanswered: { label: "Not answered", cls: "outline" },
  self: { label: "Self-graded", cls: "lilac" },
};

export function AnswerKey({ slug }: { slug: string }) {
  const wc = CONTENT[slug];
  const qs = wc.practice;
  const { setProgress, loaded } = usePepper();
  const { paper, answers } = usePaper(slug, qs);
  const [peek, setPeek] = useState(false);
  const submitted = !!paper.submittedAt;

  if (!loaded) return <div className="card"><p className="faint">Loading your paper…</p></div>;

  if (!submitted && !peek) {
    return (
      <div className="card hard sealed">
        <span className="stamp">SEALED</span>
        <h2 className="display" style={{ fontSize: "2rem" }}>Submit first, then peek.</h2>
        <p className="muted">The answer key unlocks once you submit — that’s how the real exam feels. You can always retake afterwards.</p>
        <div className="row">
          <Link className="btn ghost" href={`/w/${slug}/practice`}>Back to the paper</Link>
          <PaperControls slug={slug} questions={qs} compact />
          <button className="linkbtn" onClick={() => setPeek(true)}>just show me (no score)</button>
        </div>
      </div>
    );
  }

  const s = scorePaper(qs, answers);
  const selfTicks = paper.self ?? {};
  const selfTotal = qs.reduce((sum, q) => (q.type === "subjective" ? sum + selfScore(q.marks, selfTicks[q.id], q.rubric.length) : sum), 0);
  const totalMax = s.autoMax + s.selfMax;
  const pct = totalMax ? (s.autoScore + selfTotal) / totalMax : 0;

  const toggleTick = (qid: string, i: number, len: number) => {
    if (!submitted) return;
    const cur = [...(selfTicks[qid] ?? Array(len).fill(false))];
    cur[i] = !cur[i];
    setProgress(K.paper(slug), { ...paper, self: { ...selfTicks, [qid]: cur } });
  };

  // Topic breakdown (objective only)
  const topics = new Map<string, { got: number; max: number }>();
  for (const q of qs) {
    if (q.type === "subjective") continue;
    const t = q.topic.split(" · ")[0];
    const e = topics.get(t) ?? { got: 0, max: 0 };
    e.max += q.marks;
    if (verdict(q, answers[q.id]) === "correct") e.got += q.marks;
    topics.set(t, e);
  }

  return (
    <div className="answers">
      {submitted ? (
        <div className="scorecard">
          <div className="score-big">
            <span className="eyebrow">Your score</span>
            <span className="pixel score-num">{(s.autoScore + selfTotal).toFixed(1).replace(/\.0$/, "")}<span className="faint">/{totalMax}</span></span>
            <div className="hud-bar" style={{ ["--p" as string]: `${pct * 100}%`, ["--c" as string]: pct >= 0.8 ? "var(--green)" : pct >= 0.5 ? "var(--yellow)" : "var(--red)" }} />
            <span className="hand" style={{ fontSize: "1.3rem" }}>
              {pct >= 0.9 ? "Carolina Reaper energy. 🔥" : pct >= 0.75 ? "Spicy! Tidy up the misses and you’re set." : pct >= 0.5 ? "Solid base — revisit the red ones below." : "Good thing this is practice. Back to the explainer for a lap?"}
            </span>
          </div>
          <div className="score-parts">
            <div><span className="pixel">{s.autoScore}/{s.autoMax}</span><span>auto-graded</span></div>
            <div><span className="pixel">{selfTotal}/{s.selfMax}</span><span>self-graded (tick rubric)</span></div>
            <div><span className="pixel">{s.correctCount}</span><span>correct</span></div>
            <div><span className="pixel">{s.wrongCount}</span><span>wrong</span></div>
            <div><span className="pixel">{s.unanswered}</span><span>skipped</span></div>
          </div>
          <div className="topic-bars">
            {[...topics.entries()].map(([t, e]) => (
              <div key={t} className="topic-bar">
                <span>{t}</span>
                <div className="hud-bar sm" style={{ ["--p" as string]: `${(e.got / e.max) * 100}%`, ["--c" as string]: "var(--blue)" }} />
                <span className="mono faint">{e.got}/{e.max}</span>
              </div>
            ))}
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <PaperControls slug={slug} questions={qs} onAnswers />
          </div>
          <p className="faint" style={{ fontSize: ".82rem", marginTop: 10 }}>
            Negative marking isn’t applied here (we don’t know the exact rule for this term). MSQs need the exact set. Written answers: tick only the rubric points you <em>actually</em> made.
          </p>
        </div>
      ) : (
        <div className="callout yellow">You’re peeking without submitting — no score recorded. <Link href={`/w/${slug}/practice`}>Back to the paper</Link></div>
      )}

      <div className="callout red strong-disclaimer" style={{ margin: "22px 0" }}>
        These answers are AI-generated and vetted by students, not by the course team. If you disagree with one, <strong>verify it yourself</strong> — docs,
        a terminal, a textbook. Found a mistake? Leave a public note on that GA question so classmates see it.
      </div>

      <ol className="anslist">
        {qs.map((q, i) => {
          const a = answers[q.id];
          const v = verdict(q, a);
          const ticks = selfTicks[q.id] ?? [];
          return (
            <li key={q.id} id={q.id} className={`ans ${submitted ? v : ""}`}>
              <div className="ans-head">
                <span className="pixel">Q{String(i + 1).padStart(2, "0")}</span>
                <span className={`tag type-${q.type}`}>{TYPE_LABEL[q.type].short}</span>
                <span className="tag outline">{q.marks} mk</span>
                <span className="faint">{q.topic}</span>
                {submitted && <span className={`tag ${V[v].cls}`} style={{ marginLeft: "auto" }}>{V[v].label}</span>}
              </div>
              <div className="ans-stem"><RichP items={q.stem} /></div>
              {q.code && (
                <figure className="codefig"><figcaption className="mono">{q.code.label}</figcaption><pre><code>{q.code.text}</code></pre></figure>
              )}

              {(q.type === "mcq" || q.type === "msq") && (
                <ul className="ans-opts">
                  {q.options.map((o) => {
                    const right = q.answer.includes(o.id);
                    const mine = q.type === "mcq" ? a === o.id : Array.isArray(a) && (a as string[]).includes(o.id);
                    return (
                      <li key={o.id} className={`${right ? "right" : ""} ${mine ? "mine" : ""}`}>
                        <span className="opt-mark">{o.id}</span>
                        <span><Rich text={o.text} /></span>
                        <span className="ans-flags mono">{right ? "✓ answer" : ""}{mine ? (right ? " · yours" : "✗ yours") : ""}</span>
                      </li>
                    );
                  })}
                </ul>
              )}

              {q.type === "numeric" && (
                <p className="mono">
                  Answer: <strong>{q.answer}</strong>{q.unit ? ` ${q.unit}` : ""} <span className="faint">(±{q.tolerance})</span>
                  {a !== undefined && a !== "" && <> · yours: <strong>{String(a)}</strong></>}
                </p>
              )}

              {q.type === "subjective" && (
                <div className="ans-subj">
                  {typeof a === "string" && a.trim() && (
                    <div className="your-answer"><div className="eyebrow">Your answer</div><p>{a}</p></div>
                  )}
                  <div className="model-answer"><div className="eyebrow">A model answer</div><RichP items={q.modelAnswer} /></div>
                  <div className="rubric">
                    <div className="eyebrow">Rubric — tick what you genuinely covered {submitted && <span className="mono">· {selfScore(q.marks, ticks, q.rubric.length)}/{q.marks}</span>}</div>
                    {q.rubric.map((r, ri) => (
                      <label key={ri} className="rubric-item">
                        <input type="checkbox" checked={!!ticks[ri]} disabled={!submitted} onChange={() => toggleTick(q.id, ri, q.rubric.length)} />
                        <span>{r}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="ans-why">
                <div className="eyebrow">Why</div>
                <RichP items={q.explanation} />
                {q.relatedGA?.length ? (
                  <p className="faint" style={{ fontSize: ".85rem" }}>
                    Related GA: {q.relatedGA.map((g, gi) => (
                      <span key={g}>{gi ? ", " : ""}<Link href={`/w/${slug}/ga/${g}`}>{wc.gaQuestions.find((x) => x.id === g)?.title ?? g}</Link></span>
                    ))}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
