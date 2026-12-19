"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

// First-stage (bi-encoder) scores are quick and rough; the cross-encoder reads question + passage together.
const CANDS = [
  { t: "Calculators: the history of the pocket calculator", fast: 0.81, cross: 0.08 },
  { t: "Exam hall: what to bring and what to leave", fast: 0.78, cross: 0.71 },
  { t: "Buying a scientific calculator for engineering", fast: 0.77, cross: 0.12 },
  { t: "Exam timetable for the end term", fast: 0.74, cross: 0.22 },
  { t: "Calculator apps on phones are not allowed in exams", fast: 0.72, cross: 0.64 },
  { t: "Basic calculators are permitted in the end-term hall", fast: 0.70, cross: 0.96 },
  { t: "Exam hall seating plan", fast: 0.69, cross: 0.18 },
  { t: "Lost and found near the exam hall", fast: 0.66, cross: 0.05 },
];
const BEST = 5;
const ROW = 38;

export function RerankVisual() {
  const [on, setOn] = useState(false);
  const [short, setShort] = useState(30);
  const order = CANDS.map((c, i) => ({ ...c, i })).sort((a, b) => (on ? b.cross - a.cross : b.fast - a.fast));
  const pos = (i: number) => order.findIndex((x) => x.i === i);
  const bestPos = pos(BEST);
  const rerankMs = Math.round(short * 4);
  return (
    <div className="viz">
      <VizHead
        title="a careful second look"
        how={<>Question: “Can I take a calculator into the end-term hall?” Press the button to let a{" "}
          <Tip tip="A model that reads the question and one passage together and scores how well that passage answers it.">cross-encoder</Tip> re-order the shortlist. Only the top 3 go to the LLM.</>}
      />
      <div className="vx-row">
        <button type="button" className={`btn sm ${on ? "ghost" : "yellow"}`} onClick={() => setOn((v) => !v)}>{on ? "↺ back to first-stage order" : "▶ run the reranker"}</button>
        <span className="vx-pill">{on ? "ordered by cross-encoder" : "ordered by fast search"}</span>
      </div>
      <div className="vx-lane" style={{ height: CANDS.length * ROW + 14 }} aria-label="Shortlist, top to bottom">
        {CANDS.map((c, i) => {
          const p = pos(i);
          const score = on ? c.cross : c.fast;
          return (
            <div key={i} className="vx-lane-row" style={{ top: p * ROW + (p >= 3 ? 14 : 0) }}>
              <div className={`vx-doc ${i === BEST ? "pick" : p >= 3 ? "dim" : ""}`} style={{ display: "grid", gridTemplateColumns: "22px 1fr 90px", gap: 8, alignItems: "center", height: ROW - 6 }}>
                <span className="mono faint">{p + 1}.</span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i === BEST && "⭐ "}{c.t}</span>
                <div className="vx-meter" style={{ height: 10 }}><i style={{ width: `${score * 100}%`, ["--c" as string]: on ? "var(--pink)" : "var(--blue)" }} /></div>
              </div>
            </div>
          );
        })}
        <div className="mono faint" style={{ position: "absolute", left: 0, right: 0, top: 3 * ROW + 2, fontSize: ".62rem", textAlign: "center", borderTop: "2px dashed var(--ink)" }}>↑ sent to the LLM · ignored ↓</div>
      </div>
      <div className="vx-box">
        <span className="vx-h">how big a shortlist to rerank?</span>
        <Pick value={short} set={setShort} mono options={[10, 30, 100, 2_000_000].map((n) => ({ id: n, label: n === 2_000_000 ? "all 2 million" : `top ${n}` }))} />
        <span style={{ fontSize: ".82rem" }}>
          fast search over 2 million chunks: <b>~30 ms</b> · reranking {short.toLocaleString()} passages: <b>{rerankMs < 2000 ? `~${rerankMs} ms` : `~${(rerankMs / 3_600_000).toFixed(1)} hours`}</b>
        </span>
      </div>
      <Narrator k={`${on}${short}`} tone={short > 1000 ? "bad" : on ? "good" : "info"}>
        {short > 1000
          ? "A cross-encoder can't prepare anything in advance: every (question, passage) pair needs its own pass. Over millions of passages that takes hours. Always rerank a shortlist."
          : on
            ? `The passage that actually answers the question jumped from #${CANDS.map((c, i) => ({ ...c, i })).sort((a, b) => b.fast - a.fast).findIndex((x) => x.i === BEST) + 1} to #${bestPos + 1}. The history-of-calculators article dropped: it shares words, not meaning.`
            : "Fast search ranks by rough similarity: “calculator” articles crowd the top, and the real answer sits at #6, below the cut-off. The LLM would never see it."}
      </Narrator>
    </div>
  );
}
