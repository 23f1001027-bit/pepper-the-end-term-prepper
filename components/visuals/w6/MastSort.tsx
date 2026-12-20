"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Bin = "design" | "align" | "verify";
const BINS: { id: Bin; label: string; icon: string }[] = [
  { id: "design", label: "System design", icon: "🏗️" },
  { id: "align", label: "Agents misaligned", icon: "🔀" },
  { id: "verify", label: "Task verification", icon: "🔍" },
];
const STORIES: { s: string; a: Bin }[] = [
  { s: "Two agents both thought they were 'the writer'.", a: "design" },
  { s: "The team kept going round in circles: there was no stop condition.", a: "design" },
  { s: "The researcher found the key fact but never told the writer.", a: "align" },
  { s: "An agent ignored a teammate's warning and carried on.", a: "align" },
  { s: "An agent said it would test the code, then just wrote more code.", a: "align" },
  { s: "The team declared 'done' after one of three parts.", a: "verify" },
  { s: "Nobody checked the final report against the sources.", a: "verify" },
  { s: "The checker only confirmed the file existed, not that it was right.", a: "verify" },
];

export function MastSortVisual() {
  const [ans, setAns] = useState<Record<number, Bin>>({});
  const [check, setCheck] = useState(false);
  const all = Object.keys(ans).length === STORIES.length;
  const score = STORIES.filter((s, i) => ans[i] === s.a).length;
  return (
    <div className="viz">
      <VizHead
        title="why swarms fail"
        how={<>A large study of{" "}
          <Tip tip="Recorded runs of agents working together: every message, tool call and result.">multi-agent traces</Tip>{" "}
          sorted failures into three groups. Put each story in its group, then check.</>}
      />
      <div style={{ display: "grid", gap: 6 }}>
        {STORIES.map((st, i) => {
          const wrong = check && ans[i] && ans[i] !== st.a;
          return (
            <div key={i} className={`vx-doc ${check ? (ans[i] === st.a ? "pick" : "bad") : ans[i] ? "warn" : ""}`} style={{ display: "grid", gap: 6 }}>
              <span>{st.s}</span>
              <div className="vx-row">
                {BINS.map((b) => (
                  <button key={b.id} type="button" className={`scenario ${ans[i] === b.id ? "on" : ""}`} aria-pressed={ans[i] === b.id}
                    onClick={() => { setAns((a) => ({ ...a, [i]: b.id })); setCheck(false); }} style={{ fontSize: ".72rem" }}>
                    {b.icon} {b.label}
                  </button>
                ))}
                {wrong && <span className="vx-pill good">→ {BINS.find((b) => b.id === st.a)!.label}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" disabled={!all} onClick={() => setCheck(true)}>Check</button>
        <button type="button" className="btn sm ghost" onClick={() => { setAns({}); setCheck(false); }}>↺</button>
        {check && <span className="vx-big">{score}/{STORIES.length}</span>}
      </div>
      <Narrator k={`${check}${score}`} tone={!check ? "info" : score >= 6 ? "good" : "bad"}>
        {!check ? `${Object.keys(ans).length}/${STORIES.length} sorted. Design = how the team was set up. Misaligned = agents not working together. Verification = nobody properly checked the result.`
          : "Notice how few of these are 'the model wasn't smart enough'. Most failures are structural, so the fixes are too: clear roles, stop rules, shared state and a real final check."}
      </Narrator>
    </div>
  );
}
