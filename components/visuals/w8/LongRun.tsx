"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

type Habit = "constraints" | "log" | "verify" | "gate";
const HABITS: { id: Habit; label: string; tip: string }[] = [
  { id: "constraints", label: "constraints.md, reread at every checkpoint", tip: "Rules written once in a file, instead of trusting the agent to remember message 1 of a very long chat." },
  { id: "log", label: "progress log the next step reads", tip: "After each step the agent appends what it did and anything new it learned." },
  { id: "verify", label: "verify each checkpoint with code", tip: "A script checks the output (files exist, count matches, parses) instead of believing 'done'." },
  { id: "gate", label: "human gate before anything outbound", tip: "Publishing, sending or deleting waits for a person to say yes." },
];
type Step = { n: number; t: string; fail?: Habit; bad: string; good: string };
const STEPS: Step[] = [
  { n: 1, t: "list the 30 course pages", bad: "", good: "" },
  { n: 2, t: "download pages 1–10", bad: "", good: "" },
  { n: 3, t: "convert to Markdown", bad: "", good: "" },
  { n: 4, t: "download pages 11–20", fail: "constraints", bad: "also grabbed last year's pages (the rule was only this term's)", good: "reread constraints.md: skipped last year's pages" },
  { n: 5, t: "convert to Markdown", bad: "", good: "" },
  { n: 6, t: "download pages 21–30", fail: "log", bad: "page 24 had moved; the note about the new address was lost, so it saved an error page", good: "log said 'page 24 moved to a new URL': used the new address" },
  { n: 7, t: "build the search index", bad: "", good: "" },
  { n: 8, t: "check the work", fail: "verify", bad: "“All 30 pages done ✅” (only 27 files actually exist)", good: "verify.sh: 27/30 files → redo the 3 missing → 30/30 ✓" },
  { n: 9, t: "publish the index online", fail: "gate", bad: "published straight away, error page and old pages included", good: "waited for approval ✋, you checked it, then published" },
];

export function LongRunVisual() {
  const [on, setOn] = useState<Record<Habit, boolean>>({ constraints: false, log: false, verify: false, gate: false });
  const failures = STEPS.filter((s) => s.fail && !on[s.fail]);
  return (
    <div className="viz">
      <VizHead
        title="a long job, step by step"
        how={<>An agent runs a 9-step job:{" "}
          <Tip tip="Long-horizon: a task with many steps, where an early mistake quietly spreads into everything after it.">a long-horizon task</Tip>. Watch where it goes wrong, then switch on one habit at a time.</>}
      />
      <div className="vx-cols">
        {HABITS.map((h) => (
          <div key={h.id} style={{ display: "grid", gap: 2 }}>
            <Toggle on={on[h.id]} set={(v) => setOn((s) => ({ ...s, [h.id]: v }))}>{h.label}</Toggle>
            <small className="faint">{h.tip}</small>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gap: 4 }}>
        {STEPS.map((s) => {
          const broke = s.fail && !on[s.fail];
          const fixed = s.fail && on[s.fail];
          return (
            <div key={s.n} className={`vx-step ${broke ? "bad" : fixed ? "good" : ""}`} style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 6, alignItems: "start", textAlign: "left" }}>
              <b className="mono">{s.n}</b>
              <span>{s.t}{s.fail && <><br /><small style={{ fontFamily: "var(--f-body)", fontSize: ".76rem" }}>{broke ? `✗ ${s.bad}` : `✓ ${s.good}`}</small></>}</span>
            </div>
          );
        })}
      </div>
      <Narrator k={failures.length} tone={failures.length ? "bad" : "good"}>
        {failures.length === 4 ? "Four quiet failures, and the agent never clicked a wrong button. It forgot a rule, missed a new fact, claimed 'done' without checking, and shipped without asking."
          : failures.length ? `${failures.length} still failing. Each habit fixes a different kind of slip.`
          : "Clean run. None of these habits makes the model smarter; they make its mistakes visible early, while they're cheap to fix."}
      </Narrator>
    </div>
  );
}
