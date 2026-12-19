"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

// True (hidden) success chance per task. A is flashy but inconsistent; B is steadier.
const A_P = [0.9, 0.5, 0.6, 0.9, 0.4, 0.7, 0.5, 0.8, 0.6, 0.6];
const B_P = [0.9, 0.85, 0.8, 0.9, 0.7, 0.8, 0.75, 0.9, 0.8, 0.7];
const COST = { A: 42, B: 18 };
function rng(seed: number) { let x = seed; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; }

function run(ps: number[], trials: number, seed: number) {
  const r = rng(seed);
  return ps.map((p) => Array.from({ length: trials }, () => r() < p));
}

export function EvalRunsVisual() {
  const [trials, setTrials] = useState(1);
  const [seed, setSeed] = useState(3);
  const a = run(A_P, trials, seed * 7 + 1);
  const b = run(B_P, trials, seed * 13 + 5);
  const rate = (g: boolean[][]) => g.flat().filter(Boolean).length / g.flat().length;
  const allPass = (g: boolean[][]) => g.filter((t) => t.every(Boolean)).length;
  const ra = rate(a), rb = rate(b);
  const grid = (g: boolean[][], name: "A" | "B") => (
    <div className="vx-box">
      <span className="vx-h">agent {name} · ₹{COST[name]} per run</span>
      <div style={{ display: "grid", gap: 3 }}>
        {g.map((row, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: `52px repeat(${trials}, 1fr)`, gap: 3, alignItems: "center" }}>
            <span className="mono faint" style={{ fontSize: ".64rem" }}>task {i + 1}</span>
            {row.map((ok, j) => <span key={j} title={ok ? "pass" : "fail"} style={{ height: 14, borderRadius: 3, background: ok ? "var(--green)" : "var(--red)", opacity: ok ? 1 : 0.6 }} />)}
          </div>
        ))}
      </div>
      <span style={{ fontSize: ".82rem" }}>pass rate <b>{Math.round(rate(g) * 100)}%</b> · {trials > 1 && <><Tip tip="Tasks where every single trial passed: a measure of consistency (pass^k).">all {trials} passed</Tip>: <b>{allPass(g)}/10</b> · </>}cost ₹{COST[name] * 10 * trials}</span>
    </div>
  );
  return (
    <div className="viz">
      <VizHead
        title="one lucky run proves nothing"
        how={<>Two agents, the same 10 tasks. Choose how many times to run each task, then press re-run to see how much the results wobble.</>}
      />
      <div className="vx-row">
        <Pick value={trials} set={setTrials} mono options={[1, 3, 5, 10].map((k) => ({ id: k, label: `${k} trial${k > 1 ? "s" : ""} per task` }))} />
        <button type="button" className="btn sm yellow" onClick={() => setSeed((s) => s + 1)}>↻ re-run everything</button>
      </div>
      <div className="vx-cols">{grid(a, "A")}{grid(b, "B")}</div>
      <Narrator k={`${trials}${seed}`} tone={trials >= 5 ? "good" : "info"}>
        {trials === 1
          ? `With one run each, A scores ${Math.round(ra * 100)}% and B ${Math.round(rb * 100)}%. Press re-run a few times: the “winner” can flip. One run per task is mostly luck.`
          : trials < 5
            ? `Three trials smooth things a little: A ${Math.round(ra * 100)}%, B ${Math.round(rb * 100)}%. Look at the rows: B's are steadier.`
            : `With ${trials} trials the picture is stable: B passes about ${Math.round(rb * 100)}% vs A's ${Math.round(ra * 100)}%, is far more consistent, and costs less than half. That's a fair comparison.`}
      </Narrator>
    </div>
  );
}
