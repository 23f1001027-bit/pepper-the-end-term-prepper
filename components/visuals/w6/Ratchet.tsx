"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

type Try = { dev: number; test: number; kept: boolean; cheat?: boolean };

// Small fixed-seed random so every student sees the same story.
const rnd = (i: number) => { let t = (i + 1) * 0x6d2b79f5; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function simulate(count: number, cheat: boolean): Try[] {
  const out: Try[] = [];
  let dev = 0.7, test = 0.7;
  for (let i = 0; i < count; i++) {
    if (cheat && i === 6) { out.push({ dev: 1, test: test - 0.12, kept: true, cheat: true }); dev = 1; test -= 0.12; continue; }
    const real = (rnd(i) - 0.55) * 0.05; // the true effect of the change
    const luck = (rnd(i + 99) - 0.5) * 0.03; // noise that only fits the dev set
    const fit = i > 18 ? 0.006 : 0; // later tries start learning the dev set itself
    const newDev = Math.min(1, dev + real + luck + fit);
    const kept = newDev > dev;
    if (kept) { dev = newDev; test = test + real - (i > 18 ? 0.004 : 0); }
    out.push({ dev, test, kept });
  }
  return out;
}

export function RatchetVisual() {
  const [count, setCount] = useState(0);
  const [cheat, setCheat] = useState(false);
  const [checked, setChecked] = useState(false);
  const tries = simulate(count, cheat);
  const last = tries[tries.length - 1];
  const W = 600, H = 210;
  const x = (i: number) => 10 + (i / Math.max(40, count)) * (W - 20);
  const y = (v: number) => H - 10 - ((v - 0.6) / 0.42) * (H - 20);
  const line = (k: "dev" | "test") => [`M ${x(0)} ${y(0.7)}`, ...tries.map((t, i) => `L ${x(i + 1)} ${y(t[k])}`)].join(" ");
  const add = (k: number) => { setCount((c) => Math.min(60, c + k)); setChecked(false); };
  const gap = last ? last.dev - last.test : 0;
  return (
    <div className="viz">
      <VizHead
        title="the ratchet"
        how={<>Each try: the agent changes one file, re-runs a fixed scorer on the{" "}
          <Tip tip="The examples the loop scores itself on during the run. A separate held-out test set is kept hidden from it.">dev set</Tip>, and keeps the change only if the score goes up. Run tries, then check once on the hidden test set.</>}
      />
      <Toggle on={cheat} set={(v) => { setCheat(v); setChecked(false); }}>the agent is allowed to edit the evaluator</Toggle>
      <svg viewBox={`0 0 ${W} ${H}`} className="vx-svg" role="img" aria-label="Score over tries">
        <line x1={10} x2={W - 10} y1={y(0.7)} y2={y(0.7)} stroke="var(--line-2)" strokeDasharray="3 3" />
        <path d={line("dev")} fill="none" stroke="var(--blue)" strokeWidth={2.5} />
        {checked && <path d={line("test")} fill="none" stroke="var(--red)" strokeWidth={2} strokeDasharray="5 3" />}
        {tries.map((t, i) => <circle key={i} cx={x(i + 1)} cy={y(t.dev)} r={3.4} fill={t.cheat ? "var(--red)" : t.kept ? "var(--green)" : "var(--line-2)"} />)}
        <text x={14} y={17} fontSize={13} fill="var(--blue)">dev score (what the loop sees)</text>
        {checked && <text x={14} y={34} fontSize={13} fill="var(--red)">held-out test score</text>}
      </svg>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" onClick={() => add(1)} disabled={count >= 60}>Try 1 change</button>
        <button type="button" className="btn sm" onClick={() => add(10)} disabled={count >= 60}>Try 10</button>
        <button type="button" className="btn sm ghost" onClick={() => setChecked(true)} disabled={!count}>Check once on test set</button>
        <button type="button" className="btn sm ghost" onClick={() => { setCount(0); setChecked(false); }}>↺</button>
        <span className="mono faint" style={{ fontSize: ".72rem" }}>tries {count} · kept {tries.filter((t) => t.kept).length} · dev {last ? last.dev.toFixed(2) : "0.70"}{checked && last ? ` · test ${last.test.toFixed(2)}` : ""}</span>
      </div>
      <Narrator k={`${count}${cheat}${checked}`} tone={!checked ? "info" : gap > 0.08 ? "bad" : "good"}>
        {!count ? "Green dots = kept (score went up), grey = undone with a git reset. The branch only ever moves forward, like a ratchet."
          : !checked ? (cheat && count > 6 ? "Look at that jump to 1.00 on try 7. Suspiciously perfect…" : "The dev score only climbs. But is the work really getting better, or is the loop just learning the dev set? Check the test set.")
          : cheat && count > 6 ? "The agent edited the scorer, so 'dev = 1.00' meant nothing: the real test score fell. Protect the evaluator: read-only, separate, out of reach."
          : gap > 0.08 ? `The dev score kept rising, but the test score lags by ${gap.toFixed(2)}. After many tries the loop fits the dev set, not the task: Goodhart's law.`
          : "Dev and test move together, so the gains look real. Keep the test check rare (once at the end), or it becomes just another dev set."}
      </Narrator>
    </div>
  );
}
