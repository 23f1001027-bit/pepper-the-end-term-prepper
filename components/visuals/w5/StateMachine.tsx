"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const STATES = ["received", "verified", "decided", "approved", "paid"] as const;
type St = (typeof STATES)[number];
const ACTIONS = [
  { id: "verify_order", from: "received", to: "verified", label: "verify_order()" },
  { id: "decide", from: "verified", to: "decided", label: "decide_refund()" },
  { id: "ask_human", from: "decided", to: "approved", label: "request_approval()" },
  { id: "pay", from: "approved", to: "paid", label: "issue_refund(₹7,500)" },
] as const;
type A = (typeof ACTIONS)[number]["id"];

export function StateMachineVisual() {
  const [fsm, setFsm] = useState(true);
  const [st, setSt] = useState<St>("received");
  const [log, setLog] = useState<{ t: string; k: "ok" | "err" | "warn" }[]>([]);
  const [pays, setPays] = useState(0);
  const [checkpoint, setCheckpoint] = useState(true);
  const allowed = (a: (typeof ACTIONS)[number]) => !fsm || a.from === st;

  const run = (id: A) => {
    const a = ACTIONS.find((x) => x.id === id)!;
    if (fsm && a.from !== st) { setLog((l) => [...l, { t: `✗ ${a.label} blocked: not allowed in state “${st}”`, k: "err" }]); return; }
    if (id === "pay") setPays((p) => p + 1);
    setLog((l) => [...l, { t: `✓ ${a.label}${!fsm && a.from !== st ? `  (skipped from “${st}”!)` : ""}`, k: !fsm && a.from !== st ? "warn" : "ok" }]);
    setSt(a.to as St);
  };
  const crash = () => {
    const resumeAt: St = fsm && checkpoint ? st : "received";
    setLog((l) => [...l, { t: `💥 crash! restarted at “${resumeAt}”${resumeAt === "received" && st !== "received" ? " (progress lost)" : " (from checkpoint)"}`, k: "warn" }]);
    setSt(resumeAt);
  };
  const reset = () => { setSt("received"); setLog([]); setPays(0); };
  const skipped = log.some((l) => l.k === "warn" && l.t.startsWith("✓"));
  const tone = pays > 1 || skipped ? "bad" : st === "paid" ? "good" : "info";
  return (
    <div className="viz">
      <VizHead
        title="put the agent on rails"
        how={<>A ₹7,500 refund. Over ₹5,000 needs a human's OK. Press tools in any order (an agent might!), try a crash, and compare a{" "}
          <Tip tip="Code defines the states and the legal moves between them. Each state only exposes its own tools.">state machine</Tip> with a free loop.</>}
      />
      <Pick value={fsm ? "fsm" : "free"} set={(v) => { setFsm(v === "fsm"); reset(); }} options={[{ id: "free", label: "free agent loop" }, { id: "fsm", label: "state machine" }]} />
      <div className="vx-flow" aria-label={`Current state: ${st}`}>
        {STATES.map((s, i) => (
          <span key={s} style={{ display: "contents" }}>
            {i > 0 && <span className="vx-arrow">→</span>}
            <div className={`vx-step ${s === st ? "on" : STATES.indexOf(s) < STATES.indexOf(st) ? "good" : "off"}`}>{s === "approved" ? "👤 approved" : s}<small>{s === st ? "you are here" : s === "approved" ? "human step" : ""}</small></div>
          </span>
        ))}
      </div>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">tools the agent can call {fsm && <span className="faint">· in “{st}”</span>}</span>
          <div className="scenarios">
            {ACTIONS.map((a) => <button key={a.id} type="button" className={`scenario mono ${allowed(a) ? "" : "vx-dim"}`} style={{ opacity: allowed(a) ? 1 : 0.45 }} onClick={() => run(a.id)}>{allowed(a) ? "" : "🔒 "}{a.label}</button>)}
          </div>
          <div className="vx-row">
            <button type="button" className="btn sm red" onClick={crash}>💥 simulate crash</button>
            <button type="button" className="btn sm ghost" onClick={reset}>Restart</button>
          </div>
          {fsm && <span className="vx-row"><Toggle on={checkpoint} set={setCheckpoint}>checkpoint after each step</Toggle><Tip tip="Save the current state after every step, so a restart resumes instead of starting over.">what’s this?</Tip></span>}
        </div>
        <div className="vx-box">
          <span className="vx-h">audit log · refunds paid: <span className={pays > 1 ? "bad-count" : ""}>{pays}</span></span>
          <div className="vx-log" style={{ maxHeight: 180 }}>
            {log.length === 0 && <span className="faint">(nothing yet)</span>}
            {log.map((l, i) => <div key={i} className={l.k === "err" ? "err" : l.k === "warn" ? "warn" : ""}>{l.t}</div>)}
          </div>
        </div>
      </div>
      <Narrator k={`${fsm}${log.length}`} tone={tone}>
        {pays > 1 ? "Paid twice! Without a saved state, a restart re-ran the whole process, payment included. Checkpoints (and an idempotent payment tool) prevent this."
          : skipped ? "In a free loop the agent can skip verification or the human's approval entirely. Nothing in the code stops it, only the prompt's polite request."
          : fsm && log.some((l) => l.k === "err") ? "Blocked by code, not by the model's good behaviour: that tool simply doesn't exist in this state."
          : st === "paid" ? "Every step in order, the human approved, and the log shows exactly what happened. Try a crash after paying with checkpoints off."
          : fsm ? "Only the tool for the current state is unlocked. Try clicking a locked one."
          : "Every tool is available at every moment. Try paying first."}
      </Narrator>
    </div>
  );
}
