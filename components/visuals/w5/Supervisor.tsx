"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

type Arch = "single" | "team";
type Size = "small" | "large";

export function SupervisorVisual() {
  const [arch, setArch] = useState<Arch>("single");
  const [size, setSize] = useState<Size>("small");
  const [handoff, setHandoff] = useState(false);
  const n = size === "small" ? 3 : 25;
  const r = arch === "single"
    ? size === "small"
      ? { time: 95, tokens: 38, issues: [] as string[], ok: true }
      : { time: 610, tokens: 190, issues: ["Context overflowed: laptops 1–9 forgotten by the end", "Some prices from memory, not sources"], ok: false }
    : handoff
      ? { time: size === "small" ? 52 : 170, tokens: size === "small" ? 64 : 230, issues: [], ok: true }
      : { time: size === "small" ? 48 : 160, tokens: size === "small" ? 61 : 220, issues: ["Writer ignored the 300-word limit (never told)", "Researchers included laptops over ₹60k (budget not passed on)"], ok: false };
  const best = (size === "small" && arch === "single") || (size === "large" && arch === "team" && handoff);
  return (
    <div className="viz">
      <VizHead
        title="one agent or a team?"
        how={<>Task: “Compare laptops under ₹60k in a 300-word post, with sources.” Change the task size, the setup, and what each{" "}
          <Tip tip="What one agent passes to another when it delegates: the goal, constraints, progress so far and where files are.">handoff</Tip> carries.</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">task size</span><Pick value={size} set={setSize} options={[{ id: "small", label: "3 laptops" }, { id: "large", label: "25 laptops" }]} /></div>
        <div className="vx-box"><span className="vx-h">setup</span><Pick value={arch} set={setArch} options={[{ id: "single", label: "one agent" }, { id: "team", label: "supervisor + specialists" }]} /></div>
      </div>
      {arch === "team" && <Toggle on={handoff} set={setHandoff}>handoffs include goal, budget (₹60k), word limit and sources so far</Toggle>}
      <div className="vx-flow">
        {arch === "single" ? (
          <div className={`vx-step ${r.ok ? "good" : "bad"}`}>🤖 one agent<small>researches {n} laptops, writes, checks</small></div>
        ) : (
          <>
            <div className="vx-step on">🧭 supervisor<small>plans & splits</small></div>
            <span className="vx-arrow">→</span>
            <div style={{ display: "grid", gap: 4, flex: "1 1 140px" }}>
              {["🔎 researcher ×" + (size === "small" ? 1 : 3), "✍️ writer", "🧐 reviewer"].map((x) => (
                <div key={x} className={`vx-step ${handoff ? "good" : "bad"}`} style={{ minWidth: 0 }}>{x}<small>{handoff ? "has the full brief" : "gets only “do your part”"}</small></div>
              ))}
            </div>
            <span className="vx-arrow">→</span>
            <div className={`vx-step ${r.ok ? "good" : "bad"}`}>🧭 combine<small>final post</small></div>
          </>
        )}
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">time</span><span className="vx-big">{r.time} s</span></div>
        <div className="vx-box"><span className="vx-h">tokens used</span><span className="vx-big">{r.tokens}k</span></div>
        <div className={`vx-box ${r.issues.length ? "bad" : "good"}`}>
          <span className="vx-h">problems</span>
          {r.issues.length ? r.issues.map((x) => <div key={x} className="vx-check no"><span className="mk">✗</span><span style={{ fontSize: ".8rem" }}>{x}</span></div>) : <div className="vx-check ok"><span className="mk">✓</span><span>none</span></div>}
        </div>
      </div>
      <Narrator k={`${arch}${size}${handoff}`} tone={best ? "good" : r.ok ? "info" : "bad"}>
        {arch === "single" && size === "small" ? "For a small task, one agent is simplest, cheapest and reliable. No handoffs means nothing gets lost."
          : arch === "single" ? "25 laptops of research overflows one agent's context: early findings get dropped. This is when splitting the work pays off."
          : !handoff ? "Parallel specialists are faster, but each only knows what it was told. The budget and word limit were never passed on, so the result breaks the brief."
          : size === "small" ? "It works, but costs ~70% more tokens than one agent for the same result. For small tasks, the team is overkill."
          : "Specialists work in parallel with small, focused contexts, and full handoffs keep everyone on the brief. Here the team clearly wins."}
      </Narrator>
    </div>
  );
}
