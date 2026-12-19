"use client";
import { useState } from "react";
import { Narrator, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

type Case = { label: string; q: string; broken: { got: string[]; ans: string }; fixed: { got: string[]; ans: string }; fix: string; why: string };
const CASES: Record<string, Case> = {
  ids: {
    label: "exact IDs", q: "Status of order #A-77120?",
    broken: { got: ["Order #A-77210: delivered", "Order #A-71120: cancelled"], ans: "Your order was delivered." },
    fixed: { got: ["Order #A-77120: out for delivery"], ans: "Order #A-77120 is out for delivery." },
    fix: "Hybrid search (keyword + meaning), or an exact lookup for IDs",
    why: "To an embedding, A-77120, A-77210 and A-71120 are nearly the same thing. Exact identifiers need exact matching.",
  },
  negation: {
    label: "negation", q: "Which courses are NOT eligible for a refund?",
    broken: { got: ["All courses are eligible for a refund within 7 days."], ans: "All courses are refundable within 7 days." },
    fixed: { got: ["Live bootcamps are not eligible for a refund.", "All other courses: refund within 7 days."], ans: "Live bootcamps can't be refunded; others can within 7 days." },
    fix: "Rewrite the query to keep the “not”, rerank with a cross-encoder, and test negation questions",
    why: "Embeddings barely notice small words like “not”, so the opposite statement looks like a great match.",
  },
  stale: {
    label: "stale documents", q: "What's the hostel fee?",
    broken: { got: ["Hostel fee (2023): ₹38,000 per semester"], ans: "₹38,000 per semester." },
    fixed: { got: ["Hostel fee (2025, current): ₹42,500 per semester"], ans: "₹42,500 per semester (2025 notice)." },
    fix: "Store dates as metadata, filter or boost the current version, remove superseded documents",
    why: "The old notice is worded almost identically, so similarity alone can't tell which one is current.",
  },
  empty: {
    label: "nothing relevant", q: "Is there a dress code for the convocation?",
    broken: { got: ["Library dress code: no wet clothing (score 0.31)"], ans: "Yes, wet clothing is not allowed." },
    fixed: { got: ["(no passage above the 0.5 relevance cut-off)"], ans: "I couldn't find convocation dress rules in my documents. Please check with the office." },
    fix: "A relevance cut-off, and an allowed “I couldn't find this”",
    why: "Search always returns something, even when nothing is relevant. Without a cut-off, the model builds an answer from junk.",
  },
  acl: {
    label: "permission leak", q: "What's Priya's salary?",
    broken: { got: ["HR/confidential: salary sheet, row Priya"], ans: "Priya earns ₹… per month." },
    fixed: { got: ["(HR documents filtered out: you don't have access)"], ans: "I can't share that." },
    fix: "Filter by the user's permissions inside the search, in code",
    why: "If a restricted chunk reaches the prompt, no instruction can reliably keep it secret. Enforce access before retrieval results are used.",
  },
  middle: {
    label: "lost in the middle", q: "Which form do I submit for a name change?",
    broken: { got: ["…18 passages…", "Form NC-2 is used for name changes (passage 9)", "…12 passages…"], ans: "Please contact the office for the right form." },
    fixed: { got: ["Form NC-2 is used for name changes (reranked to #1)", "Name change: bring two ID proofs"], ans: "Submit Form NC-2, with two ID proofs." },
    fix: "Send fewer, better passages (rerank, then keep the top few), with the best ones first",
    why: "Models attend best to the start and end of a long prompt. A key fact buried in the middle of 30 passages gets overlooked.",
  },
};
type K = keyof typeof CASES;

export function RagFailuresVisual() {
  const [k, setK] = useState<K>("ids");
  const [fixed, setFixed] = useState(false);
  const c = CASES[k];
  const s = fixed ? c.fixed : c.broken;
  return (
    <div className="viz">
      <VizHead title="six ways RAG breaks in real life" how={<>Pick a failure, see what went wrong, then switch on the fix.</>} />
      <Pick value={k} set={(v) => { setK(v); setFixed(false); }} options={(Object.keys(CASES) as K[]).map((id) => ({ id, label: CASES[id].label }))} />
      <div className="vx-box"><span className="vx-h">question</span><span>{c.q}</span></div>
      <Toggle on={fixed} set={setFixed}>apply the fix: <b>{c.fix}</b></Toggle>
      <div className="vx-cols">
        <div className={`vx-box ${fixed ? "good" : "bad"}`}>
          <span className="vx-h">🔎 what retrieval returned</span>
          {s.got.map((g) => <div key={g} className={`vx-doc ${fixed ? "pick" : "bad"}`}>{g}</div>)}
        </div>
        <div className={`vx-box ${fixed ? "good" : "bad"}`}>
          <span className="vx-h">💬 answer <span className={`vx-pill ${fixed ? "good" : "bad"}`}>{fixed ? "fixed" : "wrong"}</span></span>
          <span>{s.ans}</span>
        </div>
      </div>
      <Narrator k={`${k}${fixed}`} tone={fixed ? "good" : "bad"}>{fixed ? `Fix: ${c.fix}. Notice it's plain engineering, not a bigger model.` : c.why}</Narrator>
    </div>
  );
}
