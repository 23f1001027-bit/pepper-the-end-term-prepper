"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const BUDGET = 8000;
const ITEMS = [
  { id: "sys", label: "instructions & rules", tokens: 500, kind: "need" },
  { id: "q", label: "the user's question", tokens: 100, kind: "need" },
  { id: "doc1", label: "refund policy section", tokens: 1200, kind: "relevant" },
  { id: "doc2", label: "this user's last order", tokens: 400, kind: "relevant" },
  { id: "hist", label: "summary of the chat so far", tokens: 300, kind: "relevant" },
  { id: "full", label: "full chat history, word for word", tokens: 3500, kind: "noise" },
  { id: "man", label: "entire product manual", tokens: 4800, kind: "noise" },
  { id: "faq", label: "all 200 FAQs", tokens: 2600, kind: "noise" },
] as const;
type Id = (typeof ITEMS)[number]["id"];

export function ContextBudgetVisual() {
  const [on, setOn] = useState<Set<Id>>(() => new Set(ITEMS.map((i) => i.id)));
  const chosen = ITEMS.filter((i) => on.has(i.id));
  const used = chosen.reduce((s, i) => s + i.tokens, 0);
  const over = used > BUDGET;
  const missingNeed = ITEMS.some((i) => i.kind === "need" && !on.has(i.id));
  const relevant = chosen.filter((i) => i.kind === "relevant").length;
  const noise = chosen.filter((i) => i.kind === "noise").length;
  const toggle = (id: Id) => setOn((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const tone = over || missingNeed ? "bad" : relevant === 3 && noise === 0 ? "good" : "info";
  const say = missingNeed
    ? "Without the instructions or the question itself, the model doesn't know what to do. Those always go in."
    : over
      ? `${used.toLocaleString()} tokens is over the ${BUDGET.toLocaleString()} budget. Something gets cut off, and you pay for every token you send.`
      : noise > 0
        ? `It fits, but ${noise} bulky item${noise > 1 ? "s are" : " is"} mostly irrelevant. Extra text costs money, slows replies and can distract the model from the passage that matters.`
        : relevant < 3
          ? "Lean, but a useful item is missing. The model can't use what it never sees."
          : `Just what's needed, in ${used.toLocaleString()} tokens. Choosing the right context beats stuffing in everything.`;
  return (
    <div className="viz">
      <VizHead
        title="pack the context window"
        how={<>A support bot answers “Can I get a refund for order #551?” Click items to put them in or take them out of the prompt. Budget:{" "}
          <Tip tip="Tokens are chunks of text, roughly ¾ of a word each. Each model has a maximum it can read at once.">{BUDGET.toLocaleString()} tokens</Tip>.</>}
      />
      <div className="scenarios">
        {ITEMS.map((i) => (
          <button key={i.id} type="button" className={`scenario ${on.has(i.id) ? "on" : ""}`} onClick={() => toggle(i.id)} aria-pressed={on.has(i.id)}>
            {on.has(i.id) ? "✓ " : "+ "}{i.label} <span className="mono faint">{i.tokens.toLocaleString()}</span>
          </button>
        ))}
      </div>
      <div className={`vx-box ${tone === "good" ? "good" : over ? "bad" : ""}`}>
        <span className="vx-h">used {used.toLocaleString()} / {BUDGET.toLocaleString()} tokens {over && <span className="vx-pill bad">over budget</span>}</span>
        <div className="vx-meter" style={{ display: "flex" }} role="img" aria-label={`${used} of ${BUDGET} tokens used`}>
          {chosen.map((i) => (
            <i key={i.id} title={i.label} style={{ width: `${(i.tokens / Math.max(BUDGET, used)) * 100}%`, ["--c" as string]: i.kind === "noise" ? "var(--ink-3)" : i.kind === "need" ? "var(--blue)" : "var(--green)", borderRight: "1px solid var(--paper)" }} />
          ))}
          <b style={{ left: `${(BUDGET / Math.max(BUDGET, used)) * 100}%` }} />
        </div>
        <span className="faint mono" style={{ fontSize: ".68rem" }}><span style={{ color: "var(--blue)" }}>■</span> essential · <span style={{ color: "var(--green)" }}>■</span> relevant · <span style={{ color: "var(--ink-3)" }}>■</span> mostly noise</span>
      </div>
      <Narrator k={[...on].sort().join()} tone={tone}>{say}</Narrator>
    </div>
  );
}
