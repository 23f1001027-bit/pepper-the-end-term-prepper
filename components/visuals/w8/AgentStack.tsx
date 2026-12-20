"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Layer = "skill" | "mcp" | "a2a";
const LAYERS: { id: Layer; label: string; q: string; icon: string }[] = [
  { id: "skill", label: "Skill", q: "HOW to do a job", icon: "📘" },
  { id: "mcp", label: "MCP", q: "WHAT it can reach", icon: "🔌" },
  { id: "a2a", label: "A2A", q: "WHO it can hand work to", icon: "🤝" },
];
const NEEDS: { s: string; a: Layer }[] = [
  { s: "Your team's checklist for writing release notes, step by step.", a: "skill" },
  { s: "Read and create tickets in the company issue tracker.", a: "mcp" },
  { s: "Ask the finance team's agent to approve a refund.", a: "a2a" },
  { s: "A house style for charts, plus a small script that checks colours.", a: "skill" },
  { s: "Query the sales database.", a: "mcp" },
  { s: "Discover a partner company's booking agent and send it a request.", a: "a2a" },
];

export function AgentStackVisual() {
  const [ans, setAns] = useState<Record<number, Layer>>({});
  const [check, setCheck] = useState(false);
  const all = Object.keys(ans).length === NEEDS.length;
  const score = NEEDS.filter((n, i) => ans[i] === n.a).length;
  return (
    <div className="viz">
      <VizHead
        title="three standards, three questions"
        how={<>A{" "}
          <Tip tip="A folder with a SKILL.md file: a short name and description at the top, then instructions (and optional scripts). The agent only loads the full thing when the description matches the job.">Skill</Tip>{" "}
          teaches how. MCP connects tools and data. A2A lets agents talk to other agents. Put each need in its layer.</>}
      />
      <div className="vx-cols">
        <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>
          <span className="key">---</span>{"\n"}<span className="key">name:</span> release-notes{"\n"}<span className="key">description:</span> <span className="hl">Use when writing release notes for this repo.</span>{"\n"}<span className="key">---</span>{"\n"}<span className="dim">1. Group changes by feature…{"\n"}2. Link each PR…{"\n"}3. Run scripts/check.py</span>
        </pre>
        <div style={{ display: "grid", gap: 6 }}>
          {LAYERS.map((l) => <div key={l.id} className="vx-box"><span className="vx-h">{l.icon} {l.label}</span><b>{l.q}</b></div>)}
        </div>
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        {NEEDS.map((n, i) => (
          <div key={i} className={`vx-doc ${check ? (ans[i] === n.a ? "pick" : "bad") : ans[i] ? "warn" : ""}`} style={{ display: "grid", gap: 6 }}>
            <span>{n.s}</span>
            <div className="vx-row">
              {LAYERS.map((l) => (
                <button key={l.id} type="button" className={`scenario ${ans[i] === l.id ? "on" : ""}`} aria-pressed={ans[i] === l.id}
                  onClick={() => { setAns((s) => ({ ...s, [i]: l.id })); setCheck(false); }} style={{ fontSize: ".72rem" }}>{l.icon} {l.label}</button>
              ))}
              {check && ans[i] !== n.a && <span className="vx-pill good">→ {LAYERS.find((l) => l.id === n.a)!.label}</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" disabled={!all} onClick={() => setCheck(true)}>Check</button>
        <button type="button" className="btn sm ghost" onClick={() => { setAns({}); setCheck(false); }}>↺</button>
        {check && <span className="vx-big">{score}/{NEEDS.length}</span>}
      </div>
      <Narrator k={`${check}${score}`} tone={!check ? "info" : score >= 5 ? "good" : "bad"}>
        {!check ? "Only the highlighted description sits in the agent's context all the time. The rest of a Skill loads when a job matches, which keeps context small."
          : "They stack: a Skill can tell the agent which MCP tools to use, and an A2A hand-off can reach an agent that has its own tools. Each layer is also a place to ask: do I trust this?"}
      </Narrator>
    </div>
  );
}
