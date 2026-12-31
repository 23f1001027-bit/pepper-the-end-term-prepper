"use client";
import Link from "@/components/Link";
import { useEffect, useMemo, useState } from "react";
import { usePepper } from "../PepperProvider";
import { Rich, RichP } from "../Rich";
import { SaveNudge } from "../SaveNudge";
import { Sources } from "../Sources";
import { OUTLINE } from "@/content/outline.gen";
import { shelfItem } from "@/content/shelf";
import { writtenMarks } from "@/lib/feedback";
import { earned as earnedFor, scorePaper, tidy, verdict } from "@/lib/scoring";
import { TASKS } from "@/content/endterm/tasks";
import type { ETItem, ETPaper, ETQuestion } from "@/content/endterm/types";
import { FixLinks, GROUPS, PickTag, picked } from "../practice/Picked";
import { AskAI } from "../written/AskAI";
import { Blocks } from "../written/Blocks";
import { Feedback } from "../written/Feedback";
import { useAnswers } from "../written/useAnswer";
import { isChoice, isWritten, marksOf, mmss, writtenBest, type Attempt, type PaperValue, type WrittenValue } from "./attempt";
import { AIDisclaimer, WrittenDisclaimer } from "./Disclaimer";

const list = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []);
const FILTERS = [["all", "All"], ["partial", "Partly right"], ["wrong", "Wrong"], ["unanswered", "Skipped"], ["marked", "Marked"], ["correct", "Correct"]] as const;
type Filter = (typeof FILTERS)[number][0];
const VERDICT = { correct: "✓ Correct", partial: "½ Partly right", wrong: "✗ Wrong", unanswered: "– Skipped" };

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

export function Results({ paper, qs: all, cur, value, remark, home, homeName, name, onRetake }: {
  paper: ETPaper; qs: ETItem[]; cur: Attempt; value: PaperValue; remark: (fresh: Record<string, WrittenValue>) => void; home: string; homeName: string; name: string; onRetake: () => void;
}) {
  // The MCQs and MSQs come first, so their numbers here match the paper's.
  const qs = useMemo(() => all.filter(isChoice), [all]), wr = useMemo(() => all.filter(isWritten), [all]);
  const answers = useAnswers();
  const { guest } = usePepper();
  const [filter, setFilter] = useState<Filter>("all");
  const [sure, setSure] = useState(false);
  useEffect(() => { if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  const s = useMemo(() => scorePaper(qs, cur.a), [qs, cur.a]);
  const vs = useMemo(() => qs.map((q) => verdict(q, cur.a[q.id])), [qs, cur.a]);
  const got = useMemo(() => qs.map((q) => earnedFor(q, cur.a[q.id])), [qs, cur.a]);
  const wMarks = wr.map((q) => { const v = answers.read(q.id); return writtenMarks(q, v.t, v.m); }), toMark = wMarks.filter((m) => m === null).length;
  const wGot = cur.w ?? 0, wMax = marksOf(wr);
  const max = s.autoMax + wMax, score = tidy(s.autoScore + wGot), pct = Math.round((score / max) * 100);
  const earned = (keep: (q: ETQuestion) => boolean) => ({
    got: tidy(qs.reduce((x, q, i) => x + (keep(q) ? got[i] : 0), 0)),
    max: qs.reduce((x, q) => x + (keep(q) ? q.marks : 0), 0),
  });

  const weeks = [...new Set(qs.map((q) => q.week))].sort().map((w) => ({ w, ...earned((q) => q.week === w) }));
  const close = qs.filter((q, i) => {
    if (q.type !== "msq" || (vs[i] !== "wrong" && vs[i] !== "partial")) return false;
    const mine = list(cur.a[q.id]);
    return q.answer.filter((x) => !mine.includes(x)).length + mine.filter((x) => !q.answer.includes(x)).length === 1;
  }).length;
  // What to look at again: ideas behind lost marks, biggest loss first.
  const revise = useMemo(() => {
    const m = new Map<string, { week: string; concept: string; lost: number; qs: number[] }>();
    qs.forEach((q, i) => {
      if (vs[i] === "correct") return;
      const k = `${q.week}/${q.concept}`, r = m.get(k) ?? { week: q.week, concept: q.concept, lost: 0, qs: [] };
      r.lost = tidy(r.lost + q.marks - got[i]); r.qs.push(i + 1); m.set(k, r);
    });
    return [...m.values()].sort((a, b) => b.lost - a.lost).slice(0, 6);
  }, [qs, vs, got]);
  const slow = all.map((q, i) => ({ i, s: cur.t[q.id] ?? 0 })).sort((a, b) => b.s - a.s).slice(0, 3).filter((x) => x.s >= 5);
  const num = (w: string) => shelfItem(w)?.spineNumber;
  const conceptTitle = (w: string, c: string) => OUTLINE[w]?.concepts.find((x) => x.id === c)?.title ?? c;
  const shown = qs.map((q, i) => ({ q, i, v: vs[i] })).filter(({ q, v }) => filter === "all" || (filter === "marked" ? cur.mark.includes(q.id) : v === filter));
  const n = (f: Filter) => (f === "all" ? qs.length : f === "marked" ? cur.mark.length : vs.filter((x) => x === f).length);
  const line = toMark ? `${toMark} written answer${toMark > 1 ? "s are" : " is"} waiting for your marks, further down.` : pct >= 85 ? "Spicier than the paper." : pct >= 65 ? "That’s a solid run." : pct >= 40 ? "Good base. The rest of this page shows where the marks are hiding." : "Now you know exactly what to look at. That’s what practice is for.";
  const wBest = writtenBest(value) ?? 0;
  const best = qs.length && value.best && value.best.score > s.autoScore ? value.best : null;

  const row = ({ q, i, v }: (typeof shown)[number]) => {
          const kase = paper.cases.find((c) => c.questions.includes(q))!, mine = list(cur.a[q.id]);
          return (
            <li key={q.id} id={q.id} className={`et-ans ${v}`}>
              <div className="et-ans-head">
                <strong>Q{i + 1}</strong><span className={`et-verdict ${v}`}>{VERDICT[v]}</span>
                <span className="faint">{q.type.toUpperCase()} · {got[i]}/{q.marks} · {q.topic}{cur.mark.includes(q.id) ? " · ★ marked" : ""}{cur.t[q.id] ? ` · ${mmss(cur.t[q.id])}` : ""}</span>
              </div>
              <details className="et-setup"><summary>The situation: {kase.title}</summary><RichP items={kase.setup} /></details>
              <RichP items={q.stem} />
              {q.code && <pre className="xm-code"><code>{q.code}</code></pre>}
              <p className="et-key">Correct: <b>{q.answer.join(", ")}</b> · You: <b>{mine.join(", ") || "—"}</b></p>
              <ul className="et-opts">
                {q.options.map((o) => {
                  const right = q.answer.includes(o.id), on = mine.includes(o.id), st = picked(right, on, mine.length > 0);
                  return (
                    <li key={o.id} className={st ? `pk pk-${st}` : ""}>
                      <b>{o.id}</b>
                      <div><p><Rich text={o.text} /><PickTag state={st} /></p><p className="et-why"><strong>{right ? "Correct." : "Not this."}</strong> <Rich text={o.why} /></p></div>
                    </li>
                  );
                })}
              </ul>
              <p className="et-take"><strong>Remember</strong> <Rich text={q.takeaway} /></p>
              <Sources items={q.sources} />
              <p className="et-again"><Link href={`/w/${q.week}/learn#${q.concept}`}>Revise “{conceptTitle(q.week, q.concept)}” in Week {num(q.week)} →</Link></p>
            </li>
          );
  };

  return (
    <div className="wrap et-results">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href={home}>{homeName}</Link><span className="sep">/</span><span>{name} · result</span></nav>
      {cur.timeUp && <p className="et-timeup">⏱ Time ran out, so the paper submitted itself with the answers you had saved.</p>}

      <section className="et-score">
        <div className="et-score-main">
          <span className="eyebrow">{paper.title} · {cur.mode === "exam" ? "timed exam" : "practice mode"}</span>
          <h1 className="serif"><span>{score}</span><small> / {max} marks</small></h1>
          <p>{line}</p>
        </div>
        <dl>
          <div><dt>Score</dt><dd>{pct}%</dd></div>
          {qs.length > 0 && <>
            <div className="ok"><dt>Correct</dt><dd>{s.correctCount}</dd></div>
            {s.partialCount > 0 && <div><dt>Partly right</dt><dd>{s.partialCount}</dd></div>}
            <div className="no"><dt>Wrong</dt><dd>{s.wrongCount}</dd></div>
            <div><dt>Skipped</dt><dd>{s.unanswered}</dd></div>
          </>}
          {qs.length > 0 && wr.length > 0 && <div><dt>MCQ and MSQ</dt><dd>{s.autoScore}/{s.autoMax}</dd></div>}
          {wr.length > 0 && <div><dt>Written</dt><dd>{wGot}/{wMax}</dd></div>}
          {wr.length > 0 && <div><dt>Still to mark</dt><dd>{toMark}</dd></div>}
          <div><dt>{cur.mode === "exam" ? "Time used" : "Time spent"}</dt><dd>{mmss(cur.used ?? 0)}</dd></div>
          {cur.mode === "exam" && <div><dt>Left the tab</dt><dd>{cur.away}×</dd></div>}
        </dl>
      </section>
      <FixLinks onJump={() => setFilter("all")} items={[
        ...qs.flatMap((q, i) => (vs[i] === "wrong" || vs[i] === "partial" ? [{ id: q.id, n: i + 1, partial: vs[i] === "partial" }] : [])),
        ...wr.flatMap((q, i) => (answers.read(q.id).t.trim() && wMarks[i] !== null && wMarks[i]! < q.marks ? [{ id: q.id, n: qs.length + i + 1, partial: wMarks[i]! > 0 }] : [])),
      ]} />
      {best && <p className="faint">Your best {wr.length ? "MCQ and MSQ score" : "so far"}: {best.score}/{s.autoMax} ({best.mode === "exam" ? "timed" : "practice"}).</p>}
      {wr.length > 0 && wBest > wGot && <p className="faint">Your best {qs.length ? "written score" : "so far"}: {wBest}/{wMax}.</p>}
      <SaveNudge what="answers" />
      {qs.length > 0 && wr.length > 0 && <p><a href="#written">Go to your written answers ↓</a></p>}

      {qs.length > 0 && <>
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
                <li key={r.week + r.concept}><Link href={`/w/${r.week}/learn#${r.concept}`}>{conceptTitle(r.week, r.concept)}</Link><span className="faint">Week {num(r.week)} · {r.lost} mark{r.lost !== 1 ? "s" : ""} · {r.qs.map((x) => `Q${x}`).join(", ")}</span></li>
              ))}
            </ul>
          ) : <p>Nothing. Full marks!</p>}
          {slow.length > 0 && <><h2 className="serif">Took the longest</h2><p className="et-slow">{slow.map((x) => <a key={x.i} href={`#${all[x.i].id}`} onClick={() => setFilter("all")}>Q{x.i + 1} <span className="mono">{mmss(x.s)}</span></a>)}</p></>}
        </section>
      </div>

      <AIDisclaimer short />
      <div className="et-answers-head">
        <h2 className="serif">Answers and reasons</h2>
        <div className="et-filter" role="group" aria-label="Show">
          {FILTERS.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} disabled={!n(id)} onClick={() => setFilter(id)}>{label} <span>{n(id)}</span></button>)}
        </div>
      </div>
      {filter === "all" ? GROUPS.map((g) => {
        const l = shown.filter((x) => g.has.includes(x.v));
        return l.length > 0 && (
          <section key={g.id} className={`ansgroup ${g.id}`}>
            <h3 className="serif">{g.title} <span className="faint">{l.length}</span></h3>
            <ol className="et-answers">{l.map(row)}</ol>
          </section>
        );
      }) : <ol className="et-answers">{shown.map(row)}</ol>}
      </>}

      {wr.length > 0 && (
        <section id="written" className="et-written">
          <h2 className="serif">Your written answers</h2>
          <WrittenDisclaimer />
          <ol className="et-answers">
            {wr.map((q, n) => {
              const v = answers.read(q.id), m = wMarks[n], own = m ?? (v.m ?? []).reduce<number>((x, y) => x + (y ?? 0), 0);
              return (
                <li key={q.id} id={q.id} className="et-ans">
                  <div className="et-ans-head">
                    <strong>Q{qs.length + n + 1}</strong><span className={`et-verdict ${m === null ? "" : m === q.marks ? "correct" : m === 0 ? "wrong" : q.answer ? "partial" : ""}`}>{!v.t.trim() ? "– Skipped" : m === null ? "Yours to mark" : `${own}/${q.marks}`}</span>
                    <span className="faint">{TASKS[q.kind].label} · {q.marks} marks · {q.topic}{cur.mark.includes(q.id) ? " · ★ marked" : ""}{cur.t[q.id] ? ` · ${mmss(cur.t[q.id])}` : ""}</span>
                  </div>
                  <details className="et-setup"><summary>The question</summary><Blocks items={q.setup} /><div className="wr-task"><strong>The task</strong><Blocks items={q.task} /></div></details>
                  <div className="wr-given"><strong>Your answer</strong><p>{v.t.trim() || "Nothing."}</p></div>
                  {v.t.trim() && <AskAI q={q} text={() => v.t} />}
                  <Feedback q={q} text={v.t} own={v.m} onOwn={(own) => { const next = { ...v, m: own }; answers.write(q.id, next); remark({ [q.id]: next }); }} />
                  <p className="et-again"><Link href={`/w/${q.week}/learn#${q.concept}`}>Revise “{conceptTitle(q.week, q.concept)}” in Week {num(q.week)} →</Link></p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className="et-go">
        {sure ? (
          <><span>Start again? {guest ? "This result will be gone." : wr.length ? "Your best score is kept. These answers are cleared, and so is everything you wrote." : "Your best score is kept; these answers are cleared."}</span><button type="button" className="btn yellow" onClick={onRetake}>Yes, start again</button><button type="button" className="btn ghost" onClick={() => setSure(false)}>Cancel</button></>
        ) : (
          <><Link href={home} className="btn yellow">All papers</Link><button type="button" className="btn ghost" onClick={() => setSure(true)}>Take it again</button></>
        )}
      </div>
    </div>
  );
}
