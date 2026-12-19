"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

type Ctx = { t: string; useful: boolean };
type Claim = { t: string; s: "ok" | "no" | "off" };
const Q = "What is the late fee for library books, and is there a maximum?";
const GOOD: Ctx[] = [{ t: "Late returns cost ₹2 per book per day.", useful: true }, { t: "Fines are capped at ₹100 per book.", useful: true }];
const NOISE: Ctx[] = [{ t: "The library opens at 8 AM.", useful: false }, { t: "The pool is closed on Mondays.", useful: false }];

const CASES: Record<string, { label: string; ctx: Ctx[]; claims: Claim[]; m: [number, number, number, number]; say: string }> = {
  good: { label: "healthy", ctx: GOOD, claims: [{ t: "It's ₹2 per book per day,", s: "ok" }, { t: "capped at ₹100 per book.", s: "ok" }], m: [1, 0.95, 1, 1], say: "Right passages found, nothing extra, and every claim is backed. All four scores are high." },
  noisy: { label: "junk retrieved", ctx: [GOOD[0], ...NOISE, GOOD[1]], claims: [{ t: "It's ₹2 per book per day,", s: "ok" }, { t: "capped at ₹100 per book.", s: "ok" }], m: [1, 0.95, 0.5, 1], say: "The answer is fine, but half the retrieved passages were junk. Context precision drops: you're paying for (and distracting the model with) useless text." },
  missed: { label: "missed a passage", ctx: [GOOD[0], NOISE[0]], claims: [{ t: "It's ₹2 per book per day.", s: "ok" }, { t: "I don't see a maximum mentioned.", s: "ok" }], m: [1, 0.6, 0.5, 0.5], say: "The ₹100 cap never got retrieved, so the answer is honest but incomplete. Low context recall points at retrieval: chunking, hybrid search or query rewriting." },
  invented: { label: "made-up claim", ctx: GOOD, claims: [{ t: "It's ₹2 per book per day,", s: "ok" }, { t: "capped at ₹100,", s: "ok" }, { t: "and students get the first week free.", s: "no" }], m: [0.67, 0.9, 1, 1], say: "Retrieval was perfect, yet the answer added a “first week free” rule found nowhere in the passages. Faithfulness drops: fix the prompt (stricter grounding) or the model, not the search." },
  offtopic: { label: "answers something else", ctx: GOOD, claims: [{ t: "Libraries help students by lending books for free", s: "off" }, { t: "and encourage reading habits.", s: "off" }], m: [1, 0.15, 1, 1], say: "Nothing false, nothing useful. Answer relevancy drops: the reply doesn't address the question asked." },
};
const METRICS = [
  { n: "faithfulness", tip: "Share of the answer's claims supported by the retrieved passages.", part: "answer" },
  { n: "answer relevancy", tip: "Does the answer actually address the question?", part: "answer" },
  { n: "context precision", tip: "Are the retrieved passages mostly useful (little junk)?", part: "search" },
  { n: "context recall", tip: "Did retrieval find everything needed for a full answer?", part: "search" },
];

export function RagasMeterVisual() {
  const [k, setK] = useState("invented");
  const c = CASES[k];
  const worst = c.m.indexOf(Math.min(...c.m));
  return (
    <div className="viz">
      <VizHead
        title="grade a RAG answer"
        how={<>Pick what went wrong. Each claim in the answer is checked against the passages:{" "}
          <span className="vx-claim ok">supported</span> <span className="vx-claim no">not supported</span> <span className="vx-claim off">off-topic</span>.</>}
      />
      <Pick value={k} set={setK} options={Object.entries(CASES).map(([id, x]) => ({ id, label: x.label }))} />
      <div className="vx-box"><span className="vx-h">question</span><span>{Q}</span></div>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">🔎 retrieved passages</span>
          {c.ctx.map((x, i) => (
            <div key={i} className={`vx-check ${x.useful ? "ok" : "no"}`}><span className="mk">{x.useful ? "✓" : "✗"}</span><span>{x.t}</span></div>
          ))}
          {k === "missed" && <div className="vx-check skip"><span className="mk">?</span><span className="faint">(“Fines are capped at ₹100 per book.” was never found)</span></div>}
        </div>
        <div className="vx-box">
          <span className="vx-h">💬 answer</span>
          <p style={{ margin: 0, lineHeight: 1.9 }}>{c.claims.map((x, i) => <span key={i}><span className={`vx-claim ${x.s}`}>{x.t}</span> </span>)}</p>
        </div>
      </div>
      <div className="vx-box">
        {METRICS.map((m, i) => (
          <div key={m.n} style={{ display: "grid", gridTemplateColumns: "minmax(120px, 160px) 1fr 44px", gap: 8, alignItems: "center", fontSize: ".8rem" }}>
            <span><Tip tip={m.tip}>{m.n}</Tip> <span className="faint mono" style={{ fontSize: ".62rem" }}>{m.part}</span></span>
            <div className="vx-meter"><i style={{ width: `${c.m[i] * 100}%`, ["--c" as string]: c.m[i] >= 0.8 ? "var(--green)" : c.m[i] >= 0.55 ? "var(--yellow)" : "var(--red)" }} /></div>
            <span className={`mono ${i === worst && c.m[i] < 0.8 ? "bad-count" : "faint"}`}>{c.m[i].toFixed(2)}</span>
          </div>
        ))}
      </div>
      <Narrator k={k} tone={k === "good" ? "good" : "bad"}>{c.say}</Narrator>
    </div>
  );
}
