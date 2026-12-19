"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "./ui";

// Made-up round prices, for intuition only (USD per million tokens).
const P_IN = 3, P_CACHED = 0.3, P_OUT = 15;
const FIXED = 5000;   // system prompt + tool definitions, identical every turn
const PER_TURN = 1500; // each turn adds tool output + reply to the history
const OUT = 300;
const TURNS = [5, 10, 20, 40] as const;

function run(turns: number, cache: boolean, compact: boolean) {
  const rows: { input: number; cached: number }[] = [];
  let history = 0;
  let prevInput = 0;
  for (let t = 0; t < turns; t++) {
    let compacted = false;
    if (compact && history > 12000) { history = 2000; compacted = true; } // summarise old turns
    const input = FIXED + history;
    // The cache only covers the unchanged start of last turn's prompt.
    // After compaction the history changed, so only the fixed part still matches.
    const cached = !cache || t === 0 ? 0 : compacted ? FIXED : prevInput;
    rows.push({ input, cached });
    prevInput = input;
    history += PER_TURN;
  }
  const cost = rows.reduce((s, r) => s + ((r.input - r.cached) * P_IN + r.cached * P_CACHED + OUT * P_OUT) / 1e6, 0);
  const tokens = rows.reduce((s, r) => s + r.input, 0);
  return { rows, cost, tokens };
}

export function TokenCostVisual() {
  const [turns, setTurns] = useState<(typeof TURNS)[number]>(20);
  const [cache, setCache] = useState(false);
  const [compact, setCompact] = useState(false);
  const r = run(turns, cache, compact);
  const base = run(turns, false, false);
  const max = Math.max(...base.rows.map((x) => x.input));
  const saved = 1 - r.cost / base.cost;
  return (
    <div className="viz">
      <VizHead
        title="why agent bills grow so fast"
        how={<>Choose how many turns the agent takes, then try{" "}
          <Tip tip="The provider remembers a prompt's unchanged beginning and charges much less to reuse it.">prompt caching</Tip> and{" "}
          <Tip tip="Replace old turns with a short summary so the history stops growing.">compaction</Tip>. Prices are made up, for intuition.</>}
      />
      <Pick value={turns} set={setTurns} mono options={TURNS.map((t) => ({ id: t, label: `${t} turns` }))} />
      <div className="vx-row">
        <Toggle on={cache} set={setCache}>prompt caching</Toggle>
        <Toggle on={compact} set={setCompact}>compact old turns</Toggle>
      </div>
      <div className="vx-box">
        <span className="vx-h">input tokens sent on each turn</span>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 110 }} role="img" aria-label="Bar chart of input tokens per turn">
          {r.rows.map((x, i) => (
            <div key={i} title={`turn ${i + 1}: ${x.input.toLocaleString()} tokens${x.cached ? `, ${x.cached.toLocaleString()} cached` : ""}`}
              style={{ flex: 1, height: `${(x.input / max) * 100}%`, display: "flex", flexDirection: "column", borderRadius: "3px 3px 0 0", overflow: "hidden", transition: "height .35s" }}>
              <div style={{ flex: x.input - x.cached, background: "var(--pink)" }} />
              <div style={{ flex: x.cached, background: "var(--green)" }} />
            </div>
          ))}
        </div>
        <span className="faint mono" style={{ fontSize: ".68rem" }}><span style={{ color: "var(--pink)" }}>■</span> full-price input · <span style={{ color: "var(--green)" }}>■</span> cached (10% price) · each bar = one turn</span>
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">input tokens, all turns</span><span className="vx-big">{(r.tokens / 1000).toFixed(0)}k</span><span className="faint" style={{ fontSize: ".78rem" }}>output was only {(turns * OUT / 1000).toFixed(1)}k</span></div>
        <div className={`vx-box ${saved > 0.4 ? "good" : ""}`}><span className="vx-h">cost of this run</span><span className="vx-big">${r.cost.toFixed(2)}</span><span className="faint" style={{ fontSize: ".78rem" }}>{saved > 0.005 ? `${Math.round(saved * 100)}% cheaper than no tricks` : "no savings yet"}</span></div>
      </div>
      <Narrator k={`${turns}${cache}${compact}`} tone={saved > 0.4 ? "good" : "info"}>
        {!cache && !compact
          ? `The model remembers nothing, so every turn re-sends the whole history. Over ${turns} turns that's ${(r.tokens / 1000).toFixed(0)}k input tokens for a short final answer.`
          : cache && !compact
            ? "Caching charges a fraction for the unchanged start of each prompt. It works because the fixed parts come first and new text is only added at the end."
            : !cache
              ? "Compaction stops the history from growing forever, so later turns stay small."
              : "Both together: small prompts and cheap reuse. This is how long-running agents stay affordable."}
      </Narrator>
    </div>
  );
}
