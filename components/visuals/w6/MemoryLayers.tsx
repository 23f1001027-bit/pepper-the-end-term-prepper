"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const LAYERS = [
  { id: "working", name: "Working memory", icon: "🧠", where: "the agent's context window", who: "one agent", life: "one run", eg: "“I've read 3 of 7 files so far.”" },
  { id: "handoff", name: "Handoff notes", icon: "📝", where: "progress.md, PLAN.md, a worker's JSON result", who: "the agent finishing a piece of work", life: "until the task ends", eg: "“Login done. Next: password reset. Tests: npm test.”" },
  { id: "task", name: "Shared task state", icon: "📋", where: "a task board: DB table, issues, a task list", who: "all agents, through claims", life: "the whole project", eg: "T7 · claimed by B · lease until 14:05" },
  { id: "knowledge", name: "Shared knowledge", icon: "📚", where: "AGENTS.md, skills, decision notes", who: "agents propose, humans review", life: "long-lived", eg: "“Always run the linter before committing.”" },
  { id: "log", name: "Event log", icon: "🧾", where: "git history, JSONL logs, traces", who: "everyone, append-only", life: "permanent", eg: "14:02 B claimed T7 · 14:09 B done, tests ✓" },
];

export function MemoryLayersVisual() {
  const [sel, setSel] = useState("handoff");
  const [ended, setEnded] = useState(false);
  const L = LAYERS.find((l) => l.id === sel)!;
  return (
    <div className="viz">
      <VizHead
        title="where agents keep memory"
        how={<>Agents forget everything when their context ends. Click a layer to see where it lives, then end the run and see what{" "}
          <Tip tip="Still there after the agent's context is gone, so the next run (or another agent) can pick it up.">survives</Tip>.</>}
      />
      <div style={{ display: "grid", gap: 5 }}>
        {LAYERS.map((l, i) => {
          const gone = ended && l.id === "working";
          return (
            <button key={l.id} type="button" onClick={() => setSel(l.id)} aria-pressed={sel === l.id}
              className={`vx-step ${gone ? "off" : sel === l.id ? "on" : ""}`}
              style={{ display: "grid", gridTemplateColumns: "30px 1fr auto", textAlign: "left", alignItems: "center", marginLeft: `${i * 3}%`, cursor: "pointer", textDecoration: gone ? "line-through" : undefined }}>
              <span style={{ fontSize: "1.2rem" }}>{l.icon}</span>
              <b>{l.name}</b>
              <span className="mono" style={{ fontSize: ".66rem" }}>{gone ? "wiped" : l.life}</span>
            </button>
          );
        })}
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">lives in</span><span>{L.where}</span></div>
        <div className="vx-box"><span className="vx-h">who writes it</span><span>{L.who}</span></div>
        <div className="vx-box"><span className="vx-h">looks like</span><span className="mono" style={{ fontSize: ".76rem" }}>{L.eg}</span></div>
      </div>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" onClick={() => setEnded((e) => !e)}>{ended ? "↺ Start a new run" : "■ End the run"}</button>
      </div>
      <Narrator k={`${sel}${ended}`} tone={ended ? "good" : "info"}>
        {ended ? "The context is wiped, but everything written outside the model survives. The next run starts by reading the shared state, and ends by writing it back."
          : `${L.name}: ${L.where}. ${L.id === "working" ? "Fast, but it vanishes when the run ends." : "It lives outside the model, so it outlasts any single agent."}`}
      </Narrator>
    </div>
  );
}
