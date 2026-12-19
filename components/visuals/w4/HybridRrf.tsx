"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const DOCS: Record<string, string> = {
  d1: "Fix for error E-4021: remove saved cards",
  d2: "Error E-4012: your session expired",
  d3: "Checkout page is slow or stuck",
  d4: "Payment failures: common causes",
  d5: "Update your billing address",
  d6: "Card declined at checkout",
  d7: "Why transactions don't go through",
};
const QUERIES = {
  code: { q: "error E-4021 at checkout", want: "d1", bm25: ["d1", "d2", "d6", "d3", "d4", "d5", "d7"], dense: ["d4", "d3", "d6", "d7", "d1", "d2", "d5"] },
  meaning: { q: "my money isn't getting paid, help", want: "d7", bm25: ["d4", "d6", "d3", "d1", "d7", "d2", "d5"], dense: ["d7", "d4", "d6", "d3", "d1", "d2", "d5"] },
} as const;
type QK = keyof typeof QUERIES;
type Mode = "bm25" | "dense" | "hybrid";
const K = 60;

export function HybridRrfVisual() {
  const [qk, setQk] = useState<QK>("code");
  const [mode, setMode] = useState<Mode>("hybrid");
  const [sel, setSel] = useState<string | null>(null);
  const Q = QUERIES[qk];
  const rank = (list: readonly string[], d: string) => list.indexOf(d) + 1;
  const fused = Object.keys(DOCS)
    .map((d) => ({ d, s: 1 / (K + rank(Q.bm25, d)) + 1 / (K + rank(Q.dense, d)) }))
    .sort((a, b) => b.s - a.s);
  const lists: Record<Mode, string[]> = { bm25: [...Q.bm25], dense: [...Q.dense], hybrid: fused.map((x) => x.d) };
  const top3 = lists[mode].slice(0, 3);
  const found = top3.includes(Q.want);
  const focus = sel ?? Q.want;

  const col = (m: Mode, title: string, tip: string) => (
    <div key={m} className={`vx-box ${mode === m ? (found ? "good" : "bad") : ""}`}>
      <span className="vx-h"><Tip tip={tip}>{title}</Tip>{mode === m && " · sent to LLM ↓"}</span>
      <ol style={{ margin: 0, paddingLeft: 0, listStyle: "none", display: "grid", gap: 4 }}>
        {lists[m].map((d, i) => (
          <li key={d}>
            <button type="button" onClick={() => setSel(d === sel ? null : d)} aria-pressed={d === focus}
              className={`vx-doc ${d === focus ? "pick" : ""} ${mode === m && i >= 3 ? "dim" : ""}`}
              style={{ width: "100%", textAlign: "left", cursor: "pointer", font: "inherit", fontSize: ".74rem", display: "flex", gap: 6, alignItems: "baseline" }}>
              <span className="mono faint">{i + 1}.</span>
              <span style={{ flex: 1 }}>{d === Q.want && "⭐ "}{DOCS[d]}</span>
              {m === "hybrid" && <span className="mono faint" style={{ fontSize: ".64rem" }}>{fused[i].s.toFixed(4)}</span>}
            </button>
            {mode === m && i === 2 && <div className="mono faint" style={{ fontSize: ".62rem", textAlign: "center", borderTop: "2px dashed var(--ink-3)", marginTop: 4, paddingTop: 2 }}>top 3 cut-off</div>}
          </li>
        ))}
      </ol>
    </div>
  );

  const r1 = rank(Q.bm25, focus), r2 = rank(Q.dense, focus);
  return (
    <div className="viz">
      <VizHead
        title="two search engines, one list"
        how={<>Pick a search. ⭐ marks the passage that actually answers it. Click any passage to follow it across the lists, then choose which list feeds the LLM.</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">search</span><Pick value={qk} set={(v) => { setQk(v); setSel(null); }} mono options={[{ id: "code", label: `“${QUERIES.code.q}”` }, { id: "meaning", label: `“${QUERIES.meaning.q}”` }]} /></div>
        <div className="vx-box"><span className="vx-h">feed the LLM from</span><Pick value={mode} set={setMode} options={[{ id: "bm25", label: "keyword only" }, { id: "dense", label: "meaning only" }, { id: "hybrid", label: "hybrid (RRF)" }]} /></div>
      </div>
      <div className="vx-cols">
        {col("bm25", "keyword (BM25)", "Ranks by shared words, weighting rare words like “E-4021” highly. Blind to synonyms.")}
        {col("dense", "meaning (embeddings)", "Ranks by embedding similarity. Understands paraphrases, fuzzy on exact codes.")}
        {col("hybrid", "hybrid (RRF)", "Adds 1/(60 + rank) from each list. Doing well in either list lifts a passage.")}
      </div>
      <pre className="vx-code">{`RRF("${DOCS[focus].slice(0, 26)}…") = 1/(60 + ${r1}) + 1/(60 + ${r2}) = ${(1 / (K + r1) + 1 / (K + r2)).toFixed(4)}`}</pre>
      <Narrator k={`${qk}${mode}`} tone={found ? "good" : "bad"}>
        {mode === "bm25"
          ? found ? "Keyword search nails the exact code E-4021: rare, exact tokens are its superpower." : "Keyword search looks for shared words. The best passage says “transactions don't go through”, sharing no words with the question, so it sinks."
          : mode === "dense"
            ? found ? "Meaning search understands that “money isn't getting paid” ≈ “transactions don't go through”." : "To an embedding, E-4021 and E-4012 look alike, and “checkout problems” in general look relevant. The exact fix sinks to 5th."
            : "Hybrid keeps the passage in the top 3 for both searches. Ranks from both lists are added, so you don't have to pick one engine per question."}
      </Narrator>
    </div>
  );
}
