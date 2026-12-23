"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const CACHED = ["How do I reset my password?", "How do I cancel my subscription?", "What are your support hours?"];
// Incoming questions: closest cached question, its similarity, and whether reusing that answer would be right.
const INCOMING = [
  { q: "forgot password, help!", to: 0, sim: 0.93, same: true },
  { q: "How can I reset my password?", to: 0, sim: 0.99, same: true },
  { q: "How do I pause my subscription?", to: 1, sim: 0.91, same: false },
  { q: "when is support open?", to: 2, sim: 0.9, same: true },
  { q: "How do I cancel my order?", to: 1, sim: 0.84, same: false },
  { q: "I want to stop my subscription", to: 1, sim: 0.88, same: true },
  { q: "Do you ship to Sri Lanka?", to: 2, sim: 0.41, same: false },
];

export function SemanticCacheVisual() {
  const [th, setTh] = useState(0.92);
  const rows = INCOMING.map((r) => ({ ...r, hit: r.sim >= th }));
  const good = rows.filter((r) => r.hit && r.same).length;
  const bad = rows.filter((r) => r.hit && !r.same).length;
  const miss = rows.length - good - bad;
  const saved = good + bad;
  return (
    <div className="viz">
      <VizHead
        title="reuse answers by meaning"
        how={<>Three answers are cached. Seven new questions arrive. Slide the{" "}
          <Tip tip="How similar (cosine) a new question must be to a cached one before its answer is reused.">similarity threshold</Tip> and watch hits, misses and wrong answers.</>}
      />
      <label className="vx-row" style={{ gap: 10 }}>
        <span className="vx-h">threshold</span>
        <input type="range" min={0.7} max={0.99} step={0.01} value={th} onChange={(e) => setTh(+e.target.value)} style={{ flex: 1, minWidth: 140 }} aria-label="Similarity threshold" />
        <span className="vx-big">{th.toFixed(2)}</span>
      </label>
      <div className="vx-box">
        <span className="vx-h">cache</span>
        <div className="vx-row">{CACHED.map((c, i) => <span key={i} className="vx-pill">#{i + 1} {c}</span>)}</div>
      </div>
      <div className="vx-table-wrap">
        <table className="vx-table">
          <thead><tr><th>new question</th><th>closest cached</th><th>similarity</th><th>result</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.q}>
                <td>{r.q}</td>
                <td className="mono">#{r.to + 1}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div className="vx-meter" style={{ height: 8, flex: 1, minWidth: 50 }}><i style={{ width: `${r.sim * 100}%`, ["--c" as string]: r.hit ? "var(--green)" : "var(--ink-3)" }} /><b style={{ left: `${th * 100}%` }} /></div>
                    <span className="mono">{r.sim.toFixed(2)}</span>
                  </div>
                </td>
                <td>{!r.hit ? <span className="vx-pill">miss → run RAG</span> : r.same ? <span className="vx-pill good">hit ✓</span> : <span className="vx-pill bad">wrong answer!</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">saved pipeline runs</span><span className="vx-big">{saved}/7</span></div>
        <div className={`vx-box ${bad ? "bad" : "good"}`}><span className="vx-h">wrong answers served</span><span className="vx-big">{bad}</span></div>
      </div>
      <Narrator k={`${th}`} tone={bad ? "bad" : good >= 3 ? "good" : "info"}>
        {bad
          ? `Too loose: “${rows.find((r) => r.hit && !r.same)!.q}” looks like a cached question but means something different, so the user gets the wrong answer instantly. Speed is worthless if the answer is wrong.`
          : miss === 7
            ? "Too strict: nothing ever hits, so the cache saves nothing."
            : `${good} safe hits, ${miss} misses that run the full pipeline, no wrong answers. Test thresholds with tricky near-opposite pairs (pause vs cancel).`}
      </Narrator>
    </div>
  );
}
