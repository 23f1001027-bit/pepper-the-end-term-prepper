"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Kind = "code" | "path" | "judge";
const KINDS: { id: Kind; label: string; icon: string; cost: number; note: string }[] = [
  { id: "code", label: "Deterministic", icon: "🧮", cost: 4, note: "plain code · free · exact" },
  { id: "path", label: "Trajectory", icon: "🧭", cost: 12, note: "checks the steps taken" },
  { id: "judge", label: "LLM judge", icon: "⚖️", cost: 90, note: "a model scores it · costs money · can be wrong" },
];
const CHECKS: { s: string; a: Kind }[] = [
  { s: "The summary is under 120 words.", a: "code" },
  { s: "No tool call ever sent anything outside (no send_email, no POST).", a: "code" },
  { s: "The run finished in fewer than 6 steps.", a: "code" },
  { s: "It fetched the page before it started writing the summary.", a: "path" },
  { s: "It asked for approval before any outbound action.", a: "path" },
  { s: "The summary is faithful to the page and doesn't invent facts.", a: "judge" },
];

export function EvalPickerVisual() {
  const [ans, setAns] = useState<Record<number, Kind>>({});
  const [check, setCheck] = useState(false);
  const all = Object.keys(ans).length === CHECKS.length;
  const score = CHECKS.filter((c, i) => ans[i] === c.a).length;
  return (
    <div className="viz">
      <VizHead
        title="pick the cheapest check that works"
        how={<>Task: “summarise a web page and never send anything out”. For each thing you want to test, pick the kind of{" "}
          <Tip tip="An automatic test that runs the agent (or reads its trace) and gives a score.">eval</Tip>. Rule: use the cheapest one that can actually judge it.</>}
      />
      <div className="vx-cols">
        {KINDS.map((k) => (
          <div key={k.id} className="vx-box">
            <span className="vx-h">{k.icon} {k.label}</span>
            <div className="vx-meter" aria-label={`relative cost ${k.cost}`}><i style={{ width: `${k.cost}%`, ["--c" as string]: k.cost > 50 ? "var(--bad)" : "var(--good)" }} /></div>
            <small className="faint">{k.note}</small>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        {CHECKS.map((c, i) => (
          <div key={i} className={`vx-doc ${check ? (ans[i] === c.a ? "pick" : "bad") : ans[i] ? "warn" : ""}`} style={{ display: "grid", gap: 6 }}>
            <span>{c.s}</span>
            <div className="vx-row">
              {KINDS.map((k) => (
                <button key={k.id} type="button" className={`scenario ${ans[i] === k.id ? "on" : ""}`} aria-pressed={ans[i] === k.id}
                  onClick={() => { setAns((s) => ({ ...s, [i]: k.id })); setCheck(false); }} style={{ fontSize: ".72rem" }}>{k.icon} {k.label}</button>
              ))}
              {check && ans[i] !== c.a && <span className="vx-pill good">→ {KINDS.find((k) => k.id === c.a)!.label}</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" disabled={!all} onClick={() => setCheck(true)}>Check</button>
        <button type="button" className="btn sm ghost" onClick={() => { setAns({}); setCheck(false); }}>↺</button>
        {check && <span className="vx-big">{score}/{CHECKS.length}</span>}
      </div>
      <Narrator k={`${check}${score}`} tone={!check ? "info" : score >= 5 ? "good" : "bad"}>
        {!check ? `${Object.keys(ans).length}/${CHECKS.length} chosen. Word counts, step counts and 'which tools were called' are all readable straight from the trace.`
          : "Only faithfulness truly needs a model to judge. Run the cheap checks on every change (offline, before you ship). After shipping, sample a slice of real runs (roughly 1 in 10 is a common habit) for the judge."}
      </Narrator>
    </div>
  );
}
