"use client";
import { useState } from "react";
import { Narrator, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const PATTERNS = [
  { id: "board", label: "Task board", flow: ["📋 shared list", "🐝 claim", "✅ done"], what: "Agents pull small tasks from one shared list, respecting dependencies." },
  { id: "rival", label: "Competing hypotheses", flow: ["🧪 theory A", "🧪 theory B", "🧪 theory C", "⚔️ challenge each other"], what: "Each agent tests one theory and tries to knock down the others with evidence." },
  { id: "mapreduce", label: "Map-reduce", flow: ["📚 split into chunks", "🐝🐝🐝 process each", "🧩 one agent merges"], what: "Many agents handle chunks of a big pile; one merges the results." },
  { id: "debate", label: "Debate / vote", flow: ["🙋 answer alone", "🙋 answer alone", "🙋 answer alone", "🗳️ compare or vote"], what: "Several agents answer independently, then compare, so one agent's mistake gets outvoted." },
  { id: "pipeline", label: "Pipeline with owners", flow: ["🛠️ API owner", "🎨 UI owner", "🧪 tests owner"], what: "Each agent owns one stage or set of files, so nobody overwrites anyone else." },
] as const;
type P = (typeof PATTERNS)[number]["id"];

const CASES: { q: string; a: P; why: string }[] = [
  { q: "Checkout got twice as slow last week. Is it the database, a deploy, or the servers?", a: "rival", why: "Three rival theories, each tested in parallel, with agents ruling each other's ideas in or out." },
  { q: "Summarise 2,000 customer reviews into themes.", a: "mapreduce", why: "A huge pile that splits cleanly into chunks, then one merge step." },
  { q: "Build a feature that touches the API, the UI and the tests.", a: "pipeline", why: "Cross-layer work: give each agent its own files so edits never collide." },
  { q: "Is this contract clause risky? It's a judgement call.", a: "debate", why: "Independent answers, then a comparison, reduce one agent's blind spot." },
  { q: "30 small, separate bugs, some depending on others.", a: "board", why: "Lots of independent tasks with dependencies: claim, finish, claim the next." },
];

export function TeamPatternsVisual() {
  const [ci, setCi] = useState(0);
  const [pick, setPick] = useState<P | null>(null);
  const c = CASES[ci];
  const shown = PATTERNS.find((p) => p.id === (pick ?? c.a))!;
  const right = pick === c.a;
  return (
    <div className="viz">
      <VizHead title="which team pattern?" how={<>Read the situation, then pick the pattern you&apos;d use. The diagram shows how that pattern flows.</>} />
      <div className="vx-box">
        <span className="vx-h">situation {ci + 1}/{CASES.length}</span>
        <p style={{ margin: 0, fontWeight: 600 }}>{c.q}</p>
      </div>
      <Pick value={pick ?? ("" as P)} set={(v) => setPick(v)} options={PATTERNS.map((p) => ({ id: p.id, label: p.label }))} />
      {pick && (
        <div className={`vx-box ${right ? "good" : "bad"}`}>
          <span className="vx-h">{shown.label}</span>
          <div className="vx-flow">
            {shown.flow.map((s, i) => (
              <span key={i} style={{ display: "contents" }}>
                {i > 0 && <span className="vx-arrow">→</span>}
                <div className="vx-step on">{s}</div>
              </span>
            ))}
          </div>
          <small>{shown.what}</small>
        </div>
      )}
      <div className="vx-row">
        <button type="button" className="btn sm ghost" onClick={() => { setCi((i) => (i + 1) % CASES.length); setPick(null); }}>Next situation →</button>
      </div>
      <Narrator k={`${ci}${pick}`} tone={!pick ? "info" : right ? "good" : "bad"}>
        {!pick ? "There's no single best pattern. Each fits a shape of work."
          : right ? `Yes. ${c.why}`
          : `That could work, but there's a better fit: ${PATTERNS.find((p) => p.id === c.a)!.label}. ${c.why}`}
      </Narrator>
    </div>
  );
}
