"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const Q = "How much did Asha Foods' revenue grow in 2025?";
const CHUNKS = [
  { t: "Asha Foods Annual Report 2025. Chairperson's letter.", ctx: "Opening of Asha Foods' 2025 annual report.", s: [0.71, 0.73, 0.72] },
  { t: "It grew by 12% compared with the previous year, driven by new stores.", ctx: "From Asha Foods' 2025 report, section “Revenue”: about Asha Foods' revenue growth.", s: [0.44, 0.9, 0.86], answer: true },
  { t: "Our competitor Ravi Snacks saw revenue grow 3% in 2025.", ctx: "From Asha Foods' 2025 report, section “Market”: about a competitor.", s: [0.78, 0.69, 0.7] },
  { t: "We opened 40 new stores across Kerala and Tamil Nadu.", ctx: "From Asha Foods' 2025 report, section “Expansion”.", s: [0.52, 0.61, 0.6] },
];
const MODES = [
  { id: 0, label: "plain chunks" },
  { id: 1, label: "contextual retrieval" },
  { id: 2, label: "late chunking" },
] as const;

export function ChunkContextVisual() {
  const [m, setM] = useState<0 | 1 | 2>(0);
  const ranked = CHUNKS.map((c, i) => ({ ...c, i, sc: c.s[m] })).sort((a, b) => b.sc - a.sc);
  const top = ranked[0];
  return (
    <div className="viz">
      <VizHead
        title="chunks that remember their context"
        how={<>Question: “{Q}”. The answer chunk says “<b>It</b> grew by 12%”, without saying what “it” is. Compare how each method ranks it.</>}
      />
      <Pick value={m} set={setM} options={MODES.map((x) => ({ id: x.id, label: x.label }))} />
      <div className="vx-flow">
        {m === 0 && <><div className="vx-step on">split document<small>into chunks</small></div><span className="vx-arrow">→</span><div className="vx-step">embed each chunk<small>on its own</small></div></>}
        {m === 1 && <><div className="vx-step on">split document</div><span className="vx-arrow">→</span><div className="vx-step on">🧠 LLM adds<small>a context line per chunk</small></div><span className="vx-arrow">→</span><div className="vx-step">embed<small>context + chunk</small></div></>}
        {m === 2 && <><div className="vx-step on">embed the WHOLE document<small>long-context model</small></div><span className="vx-arrow">→</span><div className="vx-step on">then split<small>the token vectors</small></div><span className="vx-arrow">→</span><div className="vx-step">pool per chunk<small>each “knows” the rest</small></div></>}
      </div>
      <div className="vx-box">
        <span className="vx-h">ranked for the question</span>
        {ranked.map((c, r) => (
          <div key={c.i} className={`vx-doc ${c.answer ? (r === 0 ? "pick" : "bad") : ""}`} style={{ display: "grid", gridTemplateColumns: "22px 1fr 110px", gap: 8, alignItems: "center" }}>
            <span className="mono faint">{r + 1}.</span>
            <span>
              {m === 1 && <span className="mono" style={{ display: "block", fontSize: ".66rem", color: "var(--blue)" }}>[{c.ctx}]</span>}
              {c.answer && "⭐ "}{c.t}
            </span>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}><div className="vx-meter" style={{ height: 8, flex: 1 }}><i style={{ width: `${c.sc * 100}%`, ["--c" as string]: c.answer ? "var(--green)" : "var(--blue)" }} /></div><span className="mono faint" style={{ fontSize: ".66rem" }}>{c.sc.toFixed(2)}</span></span>
          </div>
        ))}
      </div>
      <Narrator k={m} tone={top.answer ? "good" : "bad"}>
        {m === 0
          ? "On its own, the answer chunk never mentions Asha Foods, revenue or 2025, so it ranks last. The competitor's chunk, which mentions all three, wins. The model would answer “3%”."
          : m === 1
            ? <>An LLM wrote a one-line context for each chunk before embedding. Now the answer chunk “says” Asha Foods, revenue and 2025, and it rises to the top. Doing this for every chunk costs LLM calls; <Tip tip="The whole document is the same for every chunk's context request, so it can be cached and reused cheaply.">prompt caching</Tip> makes it much cheaper.</>
            : "The model read the whole report before splitting, so the “It” in this chunk's vector already points at Asha Foods' revenue. No extra LLM calls, but you need a long-context embedding model."}
      </Narrator>
    </div>
  );
}
