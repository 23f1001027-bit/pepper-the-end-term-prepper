"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const PARTS = [
  { id: "goal", label: "Goal", line: "## Goal\nFind which product lost the most revenue last quarter, for a board slide.",
    miss: "Solved a different problem: it reported the best-selling product instead." },
  { id: "done", label: "Done when", line: "## Done when\n- CSV: product, Q3, Q4, change\n- Totals match sales.db",
    miss: "No finish line: it stopped after one rough table with no totals." },
  { id: "context", label: "Context", line: "## Context\n- Data: sales.db, table `orders`\n- 'Revenue' = price × qty, after refunds",
    miss: "Guessed: counted refunds as revenue and queried the wrong table." },
  { id: "limits", label: "Constraints", line: "## Constraints\n- Read-only. No installs. Email nobody.",
    miss: "Installed three packages and emailed a draft to the finance team." },
  { id: "budget", label: "Budget", line: "## Budget\n- Max 30 turns. If blocked, stop and list what you need.",
    miss: "Kept going for 140 turns on a dead end before anyone noticed." },
  { id: "evidence", label: "Evidence", line: "## Return\n- 5 bullets + the SQL you ran + row counts\n- Mark guesses as ASSUMPTION",
    miss: "Said “verified ✅” with no SQL shown, so you can't check it." },
];
const PASS = [10, 7, 5, 3, 2, 1, 0];

export function BriefBuilderVisual() {
  const [on, setOn] = useState<Record<string, boolean>>({ goal: true });
  const [ran, setRan] = useState(false);
  const missing = PARTS.filter((p) => !on[p.id]);
  const pass = PASS[missing.length];
  return (
    <div className="viz">
      <VizHead
        title="build a brief"
        how={<>Switch the six parts of a{" "}
          <Tip tip="The written handover you give an agent: what you want, how you'll both know it's done, what it must know, what it must not do, when to stop and what proof to bring back.">brief</Tip>{" "}
          on and off, then run the agent 10 times. Most failed agent runs are failed briefs.</>}
      />
      <div className="vx-row">
        {PARTS.map((p) => (
          <button key={p.id} type="button" className={`scenario ${on[p.id] ? "on" : ""}`} aria-pressed={!!on[p.id]}
            onClick={() => { setOn((o) => ({ ...o, [p.id]: !o[p.id] })); setRan(false); }}>
            {on[p.id] ? "✓" : "+"} {p.label}
          </button>
        ))}
      </div>
      <div className="vx-cols">
        <pre className="vx-code" aria-label="The brief">{PARTS.filter((p) => on[p.id]).map((p) => p.line).join("\n\n") || "(empty brief)"}</pre>
        <div className="vx-box">
          <span className="vx-h">run it 10 times</span>
          <button type="button" className="btn sm yellow" onClick={() => setRan(true)}>▶ Run ×10</button>
          {ran && (
            <>
              <div className="vx-row" aria-label={`${pass} of 10 runs passed`}>
                {Array.from({ length: 10 }, (_, i) => <span key={i} className={`vx-pill ${i < pass ? "good" : "bad"}`}>{i < pass ? "✓" : "✗"}</span>)}
              </div>
              <span className="vx-big">{pass}/10</span>
              {missing.slice(0, 3).map((p) => <div key={p.id} className="vx-check no"><span className="mk">✗</span><span style={{ fontSize: ".8rem" }}><b>{p.label}:</b> {p.miss}</span></div>)}
            </>
          )}
        </div>
      </div>
      <Narrator k={`${missing.length}${ran}`} tone={!ran ? "info" : pass === 10 ? "good" : "bad"}>
        {!ran ? "Add parts, then run. One lucky success proves little; what matters is how many runs out of 10 pass."
          : pass === 10 ? "All six parts: a new colleague could do this task from the brief alone, and so can the agent, every time."
          : `${missing.length} part${missing.length > 1 ? "s" : ""} missing, so only ${pass}/10 runs pass. When a run fails, fix the brief or the check, not just that one output.`}
      </Narrator>
    </div>
  );
}
