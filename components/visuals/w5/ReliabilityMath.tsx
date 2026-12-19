"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

const MAXN = 40;

export function ReliabilityMathVisual() {
  const [p, setP] = useState(0.95);
  const [n, setN] = useState(20);
  const [verify, setVerify] = useState(false);
  // A check after each step catches 80% of failures, and a retry then succeeds with the same chance p.
  const pv = 1 - (1 - p) * (1 - 0.8 * p);
  const eff = verify ? pv : p;
  const total = eff ** n;
  const W = 300, H = 150, L = 30, B = 20;
  const xs = (k: number) => L + ((k - 1) / (MAXN - 1)) * (W - L - 8);
  const ys = (v: number) => 8 + (1 - v) * (H - B - 8);
  const curve = (q: number) => Array.from({ length: MAXN }, (_, i) => `${i ? "L" : "M"}${xs(i + 1).toFixed(1)} ${ys(q ** (i + 1)).toFixed(1)}`).join(" ");
  const wins = Math.round(total * 100);
  return (
    <div className="viz">
      <VizHead
        title="how small errors add up"
        how={<>Set how often each step works and how many steps the task has. Then add a{" "}
          <Tip tip="After each step, check the result (did the file appear? does the test pass?) and retry if it didn't work.">check-and-retry</Tip> after every step.</>}
      />
      <div className="vx-cols">
        <label className="vx-box"><span className="vx-h">each step works: {(p * 100).toFixed(1)}%</span><input type="range" min={0.8} max={0.999} step={0.001} value={p} onChange={(e) => setP(+e.target.value)} /></label>
        <label className="vx-box"><span className="vx-h">steps in the task: {n}</span><input type="range" min={1} max={MAXN} value={n} onChange={(e) => setN(+e.target.value)} /></label>
      </div>
      <Toggle on={verify} set={setVerify}>verify each step and retry on failure (catches 80% of failures)</Toggle>
      <div className="vx-cols">
        <svg className="vx-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Chance the whole task succeeds: ${(total * 100).toFixed(0)}%`}>
          {[0, 0.25, 0.5, 0.75, 1].map((v) => <g key={v}><line x1={L} x2={W - 8} y1={ys(v)} y2={ys(v)} stroke="var(--line-2)" strokeWidth={0.6} /><text x={L - 4} y={ys(v) + 3} fontSize={8} textAnchor="end" fill="var(--ink-2)">{v * 100}%</text></g>)}
          <text x={(W + L) / 2} y={H - 4} fontSize={8} textAnchor="middle" fill="var(--ink-2)">number of steps →</text>
          <path d={curve(p)} fill="none" stroke={verify ? "var(--ink-3)" : "var(--red)"} strokeWidth={verify ? 1.5 : 2.5} strokeDasharray={verify ? "4 3" : undefined} />
          {verify && <path d={curve(pv)} fill="none" stroke="var(--green)" strokeWidth={2.5} />}
          <line x1={xs(n)} x2={xs(n)} y1={8} y2={H - B} stroke="var(--ink)" strokeDasharray="3 3" />
          <circle cx={xs(n)} cy={ys(total)} r={5} fill={verify ? "var(--green)" : "var(--red)"} stroke="var(--ink)" />
        </svg>
        <div className="vx-box">
          <span className="vx-h">whole task succeeds</span>
          <span className="vx-big">{(total * 100).toFixed(total < 0.1 ? 1 : 0)}%</span>
          <span className="mono faint" style={{ fontSize: ".72rem" }}>{(eff * 100).toFixed(1)}% ^ {n} steps</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 2 }} role="img" aria-label={`${wins} of 100 runs succeed`}>
            {Array.from({ length: 100 }, (_, i) => <span key={i} style={{ aspectRatio: "1", borderRadius: 2, background: i < wins ? "var(--green)" : "var(--red)", opacity: i < wins ? 1 : 0.55 }} />)}
          </div>
          <span className="faint" style={{ fontSize: ".72rem" }}>out of 100 runs: {wins} finish, {100 - wins} fail somewhere</span>
        </div>
      </div>
      <Narrator k={`${p}${n}${verify}`} tone={total >= 0.8 ? "good" : total >= 0.4 ? "info" : "bad"}>
        {verify
          ? `Checking and retrying lifts each step from ${(p * 100).toFixed(1)}% to ${(pv * 100).toFixed(1)}%, so the whole task goes from ${((p ** n) * 100).toFixed(0)}% to ${(total * 100).toFixed(0)}%. Verification is the cheapest reliability you can buy.`
          : `${(p * 100).toFixed(1)}% per step sounds great, but over ${n} steps it multiplies down to ${(total * 100).toFixed(0)}%. Longer tasks need either very reliable steps or checks along the way.`}
      </Narrator>
    </div>
  );
}
