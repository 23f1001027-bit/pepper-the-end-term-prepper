"use client";
import Link from "@/components/Link";
import { useEffect, useMemo, useState } from "react";
import { usePepper } from "../PepperProvider";
import { Rich, RichP } from "../Rich";
import { SaveNudge } from "../SaveNudge";
import { Sources } from "../Sources";
import { OUTLINE } from "@/content/outline.gen";
import { shelfItem } from "@/content/shelf";
import { scorePaper, verdict } from "@/lib/scoring";
import type { ETPaper, ETQuestion } from "@/content/endterm/types";
import { mmss, type Attempt, type PaperValue } from "./attempt";
import { AIDisclaimer } from "./Disclaimer";

const list = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []);
const FILTERS = [["all", "All"], ["wrong", "Wrong"], ["unanswered", "Skipped"], ["marked", "Marked"], ["correct", "Correct"]] as const;
type Filter = (typeof FILTERS)[number][0];
const VERDICT = { correct: "✓ Correct", wrong: "✗ Wrong", unanswered: "– Skipped" };

function Bar({ label, got, max, href }: { label: string; got: number; max: number; href?: string }) {
  const pct = max ? Math.round((got / max) * 100) : 0;
  return (
    <div className="et-bar">
      {href ? <Link href={href}>{label}</Link> : <span>{label}</span>}
      <span className="et-track" aria-hidden><i style={{ width: `${pct}%` }} className={pct >= 75 ? "hi" : pct >= 40 ? "mid" : "lo"} /></span>
      <span className="mono">{got}/{max}</span>
    </div>
  );
}

export function Results({ paper, qs, cur, value, onRetake }: { paper: ETPaper; qs: ETQuestion[]; cur: Attempt; value: PaperValue; onRetake: () => void }) {
  const { guest } = usePepper();
  const [filter, setFilter] = useState<Filter>("all");
  const [sure, setSure] = useState(false);
  useEffect(() => { if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  const s = useMemo(() => scorePaper(qs, cur.a), [qs, cur.a]);
  const vs = useMemo(() => qs.map((q) => verdict(q, cur.a[q.id])), [qs, cur.a]);
  const max = s.autoMax, pct = Math.round((s.autoScore / max) * 100);
  const earned = (keep: (q: ETQuestion) => boolean) => ({
    got: qs.reduce((x, q, i) => x + (keep(q) && vs[i] === "correct" ? q.marks : 0), 0),
    max: qs.reduce((x, q) => x + (keep(q) ? q.marks : 0), 0),
  });

  const weeks = [...new Set(qs.map((q) => q.week))].sort().map((w) => ({ w, ...earned((q) => q.week === w) }));
  const close = qs.filter((q, i) => {
    if (q.type !== "msq" || vs[i] !== "wrong") return false;
    const mine = list(cur.a[q.id]);
    return q.answer.filter((x) => !mine.includes(x)).length + mine.filter((x) => !q.answer.includes(x)).length === 1;
  }).length;
  // What to look at again: ideas behind lost marks, biggest loss first.
  const revise = useMemo(() => {
    const m = new Map<string, { week: string; concept: string; lost: number; qs: number[] }>();
    qs.forEach((q, i) => {
      if (vs[i] === "correct") return;
      const k = `${q.week}/${q.concept}`, r = m.get(k) ?? { week: q.week, concept: q.concept, lost: 0, qs: [] };
      r.lost += q.marks; r.qs.push(i + 1); m.set(k, r);
    });
    return [...m.values()].sort((a, b) => b.lost - a.lost).slice(0, 6);
  }, [qs, vs]);
  const slow = qs.map((q, i) => ({ i, s: cur.t[q.id] ?? 0 })).sort((a, b) => b.s - a.s).slice(0, 3).filter((x) => x.s >= 5);
  const num = (w: string) => shelfItem(w)?.spineNumber;
  const conceptTitle = (w: string, c: string) => OUTLINE[w]?.concepts.find((x) => x.id === c)?.title ?? c;
  const shown = qs.map((q, i) => ({ q, i, v: vs[i] })).filter(({ q, v }) => filter === "all" || (filter === "marked" ? cur.mark.includes(q.id) : v === filter));
  const n = (f: Filter) => (f === "all" ? qs.length : f === "marked" ? cur.mark.length : vs.filter((x) => x === f).length);
  const line = pct >= 85 ? "Spicier than the paper." : pct >= 65 ? "That’s a solid run." : pct >= 40 ? "Good base. The list below shows where the marks are hiding." : "Now you know exactly what to look at. That’s what practice is for.";
  const best = value.best && value.best.score > s.autoScore ? value.best : null;

  return (
    <div className="wrap et-results">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/end-term">End-term practice</Link><span className="sep">/</span><span>Paper {paper.n} · result</span></nav>
      {cur.timeUp && <p className="et-timeup">⏱ Time ran out, so the paper submitted itself with the answers you had saved.</p>}

      <section className="et-score">
        <div className="et-score-main">
          <span className="eyebrow">{paper.title} · {cur.mode === "exam" ? "timed exam" : "practice mode"}</span>
          <h1 className="serif"><span>{s.autoScore}</span><small> / {max} marks</small></h1>
          <p>{line}</p>
        </div>
        <dl>
          <div><dt>Score</dt><dd>{pct}%</dd></div>
          <div className="ok"><dt>Correct</dt><dd>{s.correctCount}</dd></div>
          <div className="no"><dt>Wrong</dt><dd>{s.wrongCount}</dd></div>
          <div><dt>Skipped</dt><dd>{s.unanswered}</dd></div>
          <div><dt>{cur.mode === "exam" ? "Time used" : "Time spent"}</dt><dd>{mmss(cur.used ?? 0)}</dd></div>
          {cur.mode === "exam" && <div><dt>Left the tab</dt><dd>{cur.away}×</dd></div>}
        </dl>
      </section>
      {best && <p className="faint">Your best so far: {best.score}/{max} ({best.mode === "exam" ? "timed" : "practice"}).</p>}
      <SaveNudge what="answers" />

      <div className="et-break">
        <section>
          <h2 className="serif">By week</h2>
          {weeks.map((w) => <Bar key={w.w} label={`Week ${num(w.w)} · ${shelfItem(w.w)?.title}`} href={`/w/${w.w}/learn`} got={w.got} max={w.max} />)}
        </section>
        <section>
          <h2 className="serif">By type</h2>
          <Bar label="MCQ" {...earned((q) => q.type === "mcq")} />
          <Bar label="MSQ" {...earned((q) => q.type === "msq")} />
          {close > 0 && <p className="faint">{close === 1 ? "One MSQ was" : `${close} MSQs were`} a single option away from full marks.</p>}
          <h2 className="serif">By situation</h2>
          {paper.cases.map((c) => <Bar key={c.id} label={c.title} {...earned((q) => c.questions.includes(q))} />)}
        </section>
        <section>
          <h2 className="serif">Look at these again</h2>
          {revise.length ? (
            <ul className="et-revise">
              {revise.map((r) => (
                <li key={r.week + r.concept}><Link href={`/w/${r.week}/learn#${r.concept}`}>{conceptTitle(r.week, r.concept)}</Link><span className="faint">Week {num(r.week)} · {r.lost} mark{r.lost > 1 ? "s" : ""} · {r.qs.map((x) => `Q${x}`).join(", ")}</span></li>
              ))}
            </ul>
          ) : <p>Nothing. Full marks!</p>}
          {slow.length > 0 && <><h2 className="serif">Took the longest</h2><p className="et-slow">{slow.map((x) => <a key={x.i} href={`#${qs[x.i].id}`} onClick={() => setFilter("all")}>Q{x.i + 1} <span className="mono">{mmss(x.s)}</span></a>)}</p></>}
        </section>
      </div>

      <AIDisclaimer short />
      <div className="et-answers-head">
        <h2 className="serif">Answers and reasons</h2>
        <div className="et-filter" role="group" aria-label="Show">
          {FILTERS.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} disabled={!n(id)} onClick={() => setFilter(id)}>{label} <span>{n(id)}</span></button>)}
        </div>
      </div>
      <ol className="et-answers">
        {shown.map(({ q, i, v }) => {
          const kase = paper.cases.find((c) => c.questions.includes(q))!, mine = list(cur.a[q.id]);
          return (
            <li key={q.id} id={q.id} className={`et-ans ${v}`}>
              <div className="et-ans-head">
                <strong>Q{i + 1}</strong><span className={`et-verdict ${v}`}>{VERDICT[v]}</span>
                <span className="faint">{q.type.toUpperCase()} · {v === "correct" ? q.marks : 0}/{q.marks} · {q.topic}{cur.mark.includes(q.id) ? " · ★ marked" : ""}{cur.t[q.id] ? ` · ${mmss(cur.t[q.id])}` : ""}</span>
              </div>
              <details className="et-setup"><summary>The situation: {kase.title}</summary><RichP items={kase.setup} /></details>
              <RichP items={q.stem} />
              {q.code && <pre className="xm-code"><code>{q.code}</code></pre>}
              <p className="et-key">Correct: <b>{q.answer.join(", ")}</b> · You: <b>{mine.join(", ") || "—"}</b></p>
              <ul className="et-opts">
                {q.options.map((o) => {
                  const right = q.answer.includes(o.id), on = mine.includes(o.id);
                  return (
                    <li key={o.id} className={`${right ? "right" : ""} ${on && !right ? "wrong" : ""}`}>
                      <b>{o.id}</b>
                      <div><p><Rich text={o.text} />{on && <span className="et-you">your pick</span>}</p><p className="et-why"><strong>{right ? "Correct." : "Not this."}</strong> <Rich text={o.why} /></p></div>
                    </li>
                  );
                })}
              </ul>
              <p className="et-take"><strong>Remember</strong> <Rich text={q.takeaway} /></p>
              <Sources items={q.sources} />
              <p className="et-again"><Link href={`/w/${q.week}/learn#${q.concept}`}>Revise “{conceptTitle(q.week, q.concept)}” in Week {num(q.week)} →</Link></p>
            </li>
          );
        })}
      </ol>

      <div className="et-go">
        {sure ? (
          <><span>Start again? {guest ? "This result will be gone." : "Your best score is kept; these answers are cleared."}</span><button type="button" className="btn yellow" onClick={onRetake}>Yes, start again</button><button type="button" className="btn ghost" onClick={() => setSure(false)}>Cancel</button></>
        ) : (
          <><Link href="/end-term" className="btn yellow">All papers</Link><button type="button" className="btn ghost" onClick={() => setSure(true)}>Take it again</button></>
        )}
      </div>
    </div>
  );
}
