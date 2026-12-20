"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

type Cell = { id: string; goal: string; col: "open" | "claimed" | "done"; who?: string; note?: string; bad?: boolean };

/** Scripted 4-step story; the toggles change what happens at each step. */
function board(step: number, atomic: boolean, lease: boolean): { cells: Cell[]; log: string[] } {
  const c: Record<string, Cell> = {
    t1: { id: "T1", goal: "write schema", col: "open" },
    t2: { id: "T2", goal: "seed data", col: "open" },
    t3: { id: "T3", goal: "API routes", col: "open" },
    t4: { id: "T4", goal: "tests for API", col: "open", note: "needs T3" },
  };
  const log: string[] = [];
  if (step >= 1) {
    if (atomic) { c.t1 = { ...c.t1, col: "claimed", who: "A" }; c.t2 = { ...c.t2, col: "claimed", who: "B" }; log.push("A and B grab at the same moment → A gets T1, B's claim fails, B takes T2"); }
    else { c.t1 = { ...c.t1, col: "claimed", who: "A + B", bad: true }; log.push("A and B both read 'T1 open' and both start it → duplicate work"); }
    c.t3 = { ...c.t3, col: "claimed", who: "C" }; log.push("C claims T3");
  }
  if (step >= 2) {
    c.t3 = { ...c.t3, who: "C 💥", note: "C crashed", bad: true }; log.push("C crashes halfway through T3");
    c.t1 = { ...c.t1, col: "done" }; if (atomic) c.t2 = { ...c.t2, col: "done" };
    log.push(atomic ? "A finishes T1, B finishes T2" : "A and B both finish T1 → two conflicting versions; T2 still open");
  }
  if (step >= 3) {
    if (lease) { c.t3 = { ...c.t3, col: "claimed", who: "A", note: "lease expired → reclaimed", bad: false }; log.push("C's 15-min lease runs out → T3 goes back to open → A claims it"); }
    else { log.push("T3 still says 'claimed by C'… forever. Nobody else may touch it."); }
  }
  if (step >= 4) {
    if (lease) { c.t3 = { ...c.t3, col: "done" }; c.t4 = { ...c.t4, col: "claimed", who: "B", note: "T3 done → unblocked" }; log.push("A finishes T3 → T4 is unblocked → B claims it"); }
    else { c.t4 = { ...c.t4, note: "blocked: waits on T3", bad: true }; log.push("T4 can't start: it depends on the stuck T3"); }
    if (!atomic) c.t2 = { ...c.t2, col: "claimed", who: "B" };
  }
  return { cells: Object.values(c), log };
}

const STEPS = ["start", "agents claim", "something breaks", "time passes", "next round"];

export function TaskBoardVisual() {
  const [atomic, setAtomic] = useState(false);
  const [lease, setLease] = useState(false);
  const [step, setStep] = useState(0);
  const { cells, log } = board(step, atomic, lease);
  const good = atomic && lease;
  return (
    <div className="viz">
      <VizHead
        title="a shared task board"
        how={<>Three agents (A, B, C) share one board. Step through, then turn on{" "}
          <Tip tip="Checking 'is it free?' and taking it happen as ONE step, so two agents can never both win the same task.">atomic claims</Tip> and{" "}
          <Tip tip="A claim that expires after a set time. If the agent dies, the task goes back on the board automatically.">leases</Tip> and replay.</>}
      />
      <div className="vx-cols">
        <Toggle on={atomic} set={(v) => { setAtomic(v); setStep(0); }}>atomic claims</Toggle>
        <Toggle on={lease} set={(v) => { setLease(v); setStep(0); }}>claims expire (leases)</Toggle>
      </div>
      <div className="vx-cols" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        {(["open", "claimed", "done"] as const).map((col) => (
          <div key={col} className="vx-box" style={{ minHeight: 150 }}>
            <span className="vx-h">{col}</span>
            {cells.filter((x) => x.col === col).map((x) => (
              <div key={x.id} className={`vx-doc ${x.bad ? "bad" : col === "done" ? "pick" : ""}`}>
                <b>{x.id} · {x.goal}</b>
                {x.who && <span className="mono" style={{ fontSize: ".68rem" }}>owner: {x.who}</span>}
                {x.note && <small className="faint" style={{ display: "block" }}>{x.note}</small>}
              </div>
            ))}
          </div>
        ))}
      </div>
      <pre className="vx-log">{log.length ? log.map((l, i) => <span key={i}>{l}</span>) : <span>(board ready: 4 tasks, T4 depends on T3)</span>}</pre>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" disabled={step >= 4} onClick={() => setStep((s) => s + 1)}>▶ {STEPS[Math.min(4, step + 1)]}</button>
        <button type="button" className="btn sm ghost" onClick={() => setStep(0)}>↺ Replay</button>
      </div>
      <Narrator k={`${step}${atomic}${lease}`} tone={step < 4 ? "info" : good ? "good" : "bad"}>
        {step < 4 ? "Watch the claimed column: who owns what, and what happens when two agents move at once or one dies."
          : good ? "No duplicates, no stuck tasks, and dependencies flow in order. Atomic claims stop double work; leases let the board heal itself after a crash."
          : !atomic && !lease ? "Duplicate work on T1 and a task stuck forever on T3. This is what swarms look like without coordination rules."
          : !atomic ? "Leases rescued T3, but A and B still duplicated T1 and produced conflicting results."
          : "Claims were clean, but C's crash left T3 locked forever, and T4 can never start."}
      </Narrator>
    </div>
  );
}
