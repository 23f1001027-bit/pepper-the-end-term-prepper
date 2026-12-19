"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "./ui";

// Toy 2-D "meaning map". Real embeddings have hundreds of dimensions; the idea is the same.
const DOCS = [
  { t: "Budget airfare deals for students", a: 20 },
  { t: "How to book a train ticket", a: 42 },
  { t: "Packing list for a weekend trip", a: 64 },
  { t: "Laptop won't turn on: what to check", a: 150 },
  { t: "Speed up a slow computer", a: 170 },
  { t: "Quick high-protein dinners", a: 255 },
  { t: "Meal prep on a small budget", a: 280 },
  { t: "Yoga for back pain", a: 318 },
];
const QUERIES = [
  { id: "flights", q: "cheap flights", a: 26 },
  { id: "pc", q: "my PC is really slow", a: 166 },
  { id: "food", q: "healthy food for the week", a: 270 },
] as const;
type Q = (typeof QUERIES)[number]["id"];

const rad = (d: number) => (d * Math.PI) / 180;
const words = (s: string) => new Set(s.toLowerCase().replace(/[^a-z ]/g, "").split(" ").filter((w) => w.length > 3));

export function EmbedSearchVisual() {
  const [qid, setQid] = useState<Q>("flights");
  const query = QUERIES.find((q) => q.id === qid)!;
  const scored = DOCS.map((d) => ({ ...d, cos: Math.cos(rad(d.a - query.a)), shared: [...words(d.t)].filter((w) => words(query.q).has(w)).length }))
    .sort((x, y) => y.cos - x.cos);
  const top = scored.slice(0, 3);
  const R = 95, C = 110;
  const pt = (a: number, r = R) => ({ x: C + r * Math.cos(rad(a)), y: C - r * Math.sin(rad(a)) });
  const qp = pt(query.a);
  return (
    <div className="viz">
      <VizHead
        title="search by meaning, not by words"
        how={<>Pick a search. Each text is an arrow on a meaning map; the closest arrows (highest{" "}
          <Tip tip="Cosine similarity compares the direction of two vectors: 1 = same direction (same meaning), 0 = unrelated.">cosine similarity</Tip>) win.</>}
      />
      <Pick value={qid} set={setQid} options={QUERIES.map((q) => ({ id: q.id, label: `“${q.q}”` }))} />
      <div className="vx-cols">
        <div className="vx-box" style={{ justifyItems: "center" }}>
          <span className="vx-h" style={{ justifySelf: "start" }}>meaning map (2 of many dimensions)</span>
          <svg viewBox="0 0 220 220" width="100%" style={{ maxWidth: 260 }} role="img" aria-label="Documents and the query plotted as arrows from the centre">
            <circle cx={C} cy={C} r={R} fill="none" stroke="var(--line-2)" strokeDasharray="3 4" />
            {DOCS.map((d) => {
              const p = pt(d.a); const isTop = top.some((t) => t.t === d.t);
              return <g key={d.t}><line x1={C} y1={C} x2={p.x} y2={p.y} stroke={isTop ? "var(--green)" : "var(--line-2)"} strokeWidth={isTop ? 2.5 : 1} /><circle cx={p.x} cy={p.y} r={isTop ? 6 : 4} fill={isTop ? "var(--green)" : "var(--ink-3)"}><title>{d.t}</title></circle></g>;
            })}
            <line x1={C} y1={C} x2={qp.x} y2={qp.y} stroke="var(--pink)" strokeWidth={3} />
            <circle cx={qp.x} cy={qp.y} r={7} fill="var(--pink)" stroke="var(--ink)" />
            <circle cx={C} cy={C} r={3} fill="var(--ink)" />
          </svg>
          <span className="faint mono" style={{ fontSize: ".68rem" }}><span style={{ color: "var(--pink)" }}>●</span> your query · <span style={{ color: "var(--green)" }}>●</span> top 3 matches</span>
        </div>
        <div className="vx-box">
          <span className="vx-h">ranked results</span>
          <div className="vx-table-wrap">
            <table className="vx-table">
              <thead><tr><th>text</th><th>cosine</th><th><Tip tip="How many words the text shares with the query. Keyword search depends on this.">shared words</Tip></th></tr></thead>
              <tbody>
                {scored.map((d, i) => (
                  <tr key={d.t} className={i >= 3 ? "off" : ""}>
                    <td className={i < 3 ? "win" : ""}>{d.t}</td>
                    <td className="mono">{d.cos.toFixed(2)}</td>
                    <td className={`mono ${d.shared ? "" : "none"}`}>{d.shared}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Narrator k={qid} tone="good">
        The best match, “{top[0].t}”, scores {top[0].cos.toFixed(2)} yet shares {top[0].shared === 0 ? "no words" : `only ${top[0].shared} word${top[0].shared > 1 ? "s" : ""}`} with “{query.q}”.
        {" "}Keyword search would struggle; embeddings match on meaning. Remember: embed the query with the same model as the documents.
      </Narrator>
    </div>
  );
}
