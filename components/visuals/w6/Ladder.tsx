"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const RUNGS = [
  { name: "Script / one call", icon: "📜", cost: 1, problem: "none — cheapest and most reliable" },
  { name: "One agent", icon: "🤖", cost: 2, problem: "you must write a clear brief and a check" },
  { name: "Agent loop", icon: "🔁", cost: 3, problem: "state on disk, stop rules, overfitting the check" },
  { name: "Sub-agents", icon: "🌿", cost: 4, problem: "handoff contracts, merging, a bad worker" },
  { name: "Swarm / team", icon: "🐝", cost: 5, problem: "claims, conflicts, shared memory, trust" },
];

type T = { id: string; label: string; best: number; signals: string[]; weak: string[] };
const TASKS: T[] = [
  { id: "rename", label: "Rename 500 files by a fixed rule", best: 0,
    signals: ["steps are known", "a script can check it"], weak: [] },
  { id: "bug", label: "Find why one test fails", best: 1,
    signals: ["steps unknown", "fits in one context"],
    weak: ["A script can't do it: nobody knows the steps in advance. Someone (or something) has to explore."] },
  { id: "tests", label: "Add tests to 40 modules overnight", best: 2,
    signals: ["many small tasks", "tests check each one", "one context would overflow"],
    weak: ["Steps aren't fixed, so a script can't do it.", "One long session fills its context by module 10 and starts forgetting earlier decisions."] },
  { id: "review", label: "Review 5 big folders of a repo", best: 3,
    signals: ["independent parts", "read-heavy", "too much for one context"],
    weak: ["Steps aren't fixed.", "One agent reading all 5 folders runs out of room.", "A loop does them one by one: slow, and no single place to merge findings."] },
  { id: "outage", label: "Debug an outage with 3 rival theories", best: 4,
    signals: ["parallel work", "workers must challenge each other"],
    weak: ["Steps aren't fixed.", "One agent tends to lock onto its first theory.", "A loop tests theories one at a time, slowly.", "Sub-agents can't talk to each other, so nobody rules a theory out with another's evidence."] },
];

export function LadderVisual() {
  const [task, setTask] = useState("rename");
  const [rung, setRung] = useState<number | null>(null);
  const t = TASKS.find((x) => x.id === task)!;
  const verdict = rung === null ? null : rung === t.best ? "fit" : rung > t.best ? "over" : "weak";
  return (
    <div className="viz">
      <VizHead
        title="the delegation ladder"
        how={<>Pick a task, then pick the rung you&apos;d use. Climb only when the rung below fails for a reason the next one fixes. Higher rungs burn far more{" "}
          <Tip tip="Text pieces the model reads and writes. More agents = more reading of the same material = more tokens = more money.">tokens</Tip>.</>}
      />
      <div className="vx-box">
        <span className="vx-h">the task</span>
        <Pick value={task} set={(v) => { setTask(v); setRung(null); }} options={TASKS.map((x) => ({ id: x.id, label: x.label }))} />
        <div className="vx-row">{t.signals.map((s) => <span key={s} className="vx-pill">{s}</span>)}</div>
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        {[...RUNGS].map((r, i) => ({ r, i })).reverse().map(({ r, i }) => (
          <button key={r.name} type="button" onClick={() => setRung(i)} aria-pressed={rung === i}
            className={`vx-step ${rung === i ? (verdict === "fit" ? "good" : "bad") : ""}`}
            style={{ display: "grid", gridTemplateColumns: "34px 1fr auto", textAlign: "left", alignItems: "center", marginLeft: `${i * 4}%`, cursor: "pointer" }}>
            <span style={{ fontSize: "1.3rem" }}>{r.icon}</span>
            <span><b>{i}. {r.name}</b><small style={{ display: "block", opacity: .75 }}>new problem: {r.problem}</small></span>
            <span className="mono" title="rough token cost" style={{ letterSpacing: 2 }}>{"●".repeat(r.cost)}{"○".repeat(5 - r.cost)}</span>
          </button>
        ))}
      </div>
      <Narrator k={`${task}${rung}`} tone={verdict === "fit" ? "good" : verdict ? "bad" : "info"}>
        {rung === null ? "Pick a rung. The dots on the right are rough cost: one agent uses roughly 4× the tokens of a chat, and many agents roughly 15×."
          : verdict === "fit" ? `Right rung. ${t.signals.join(", ")}: that's exactly what "${RUNGS[rung].name}" is for, and nothing cheaper would work.`
          : verdict === "over" ? `It would work, but it's overkill: more tokens, plus a new problem you didn't need (${RUNGS[rung].problem}). "${RUNGS[t.best].name}" is enough here.`
          : t.weak[rung] ?? "Too weak for this task."}
      </Narrator>
    </div>
  );
}
