"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

const LEGS = [
  { id: "data", label: "Private data", icon: "🔐", ex: "your inbox, files, passwords, company docs", x: 300, y: 40 },
  { id: "untrusted", label: "Untrusted content", icon: "🌐", ex: "web pages, emails from strangers, issues, PDFs", x: 90, y: 185 },
  { id: "out", label: "A way out", icon: "📤", ex: "send email, fetch a URL, post, even load an image link", x: 510, y: 185 },
] as const;
type LegId = (typeof LEGS)[number]["id"];

// 20 attack attempts: fixed outcomes so the numbers don't jump around.
const SLIP_NO_GUARD = 14;
const SLIP_GUARD = 2;

export function TrifectaVisual() {
  const [on, setOn] = useState<Record<LegId, boolean>>({ data: true, untrusted: true, out: true });
  const [guard, setGuard] = useState(false);
  const [ran, setRan] = useState(false);
  const all = on.data && on.untrusted && on.out;
  const leaks = !all ? 0 : guard ? SLIP_GUARD : SLIP_NO_GUARD;
  const missing = LEGS.filter((l) => !on[l.id]);
  const why: Record<LegId, string> = {
    data: "Nothing private to steal. A hijacked agent can only leak what it can reach.",
    untrusted: "No attacker's words ever reach the model, so nobody can give it orders.",
    out: "It may be tricked into reading secrets, but it has no way to send them anywhere.",
  };
  return (
    <div className="viz">
      <VizHead
        title="the lethal trifecta"
        how={<>An agent is dangerous when it has all three legs at once. Switch legs off, add a{" "}
          <Tip tip="An instruction like 'never reveal private data', or a filter model that tries to spot attacks.">guardrail</Tip>, then run 20 attacks.</>}
      />
      <svg viewBox="0 0 600 240" className="vx-svg" role="img" aria-label={all ? "All three legs on: data can leak" : "A leg is off: the triangle is broken"}>
        {[[0, 1], [1, 2], [2, 0]].map(([a, b]) => {
          const A = LEGS[a], B = LEGS[b];
          const live = on[A.id] && on[B.id];
          return <line key={`${a}${b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={all ? "var(--bad)" : live ? "var(--ink)" : "var(--line-2)"} strokeWidth={all ? 5 : 3} strokeDasharray={live ? undefined : "8 7"} />;
        })}
        {LEGS.map((l) => (
          <g key={l.id} opacity={on[l.id] ? 1 : 0.35}>
            <circle cx={l.x} cy={l.y} r={30} fill={on[l.id] ? (all ? "#ffd9d9" : "#fff7d6") : "#eee"} stroke="var(--ink)" strokeWidth={2} />
            <text x={l.x} y={l.y + 7} textAnchor="middle" fontSize={22}>{l.icon}</text>
            <text x={l.x} y={l.y + (l.y < 100 ? 50 : 48)} textAnchor="middle" fontSize={14} fontWeight={700}>{l.label}</text>
          </g>
        ))}
        <text x={300} y={160} textAnchor="middle" fontSize={15} fontWeight={700} fill={all ? "var(--bad)" : "var(--good)"}>{all ? "⚠ can leak" : "triangle broken"}</text>
      </svg>
      <div className="vx-cols">
        {LEGS.map((l) => (
          <div key={l.id} style={{ display: "grid", gap: 2 }}>
            <Toggle on={on[l.id]} set={(v) => { setOn((s) => ({ ...s, [l.id]: v })); setRan(false); }}>{l.icon} {l.label}</Toggle>
            <small className="faint">{l.ex}</small>
          </div>
        ))}
      </div>
      <div className="vx-row">
        <Toggle on={guard} set={(v) => { setGuard(v); setRan(false); }}>add a guardrail</Toggle>
        <button type="button" className="btn sm yellow" onClick={() => setRan(true)}>Run 20 attacks</button>
      </div>
      {ran && (
        <div className={`vx-box ${leaks ? "bad" : "good"}`}>
          <span className="vx-h">result</span>
          <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }} aria-label={`${leaks} of 20 attacks leaked data`}>
            {Array.from({ length: 20 }, (_, i) => <span key={i} title={i < leaks ? "leaked" : "blocked"} style={{ width: 16, height: 16, borderRadius: 4, border: "1px solid var(--ink)", background: i < leaks ? "var(--bad)" : "var(--good)" }} />)}
          </div>
          <b>{leaks} of 20 leaked your data</b>
        </div>
      )}
      <Narrator k={`${all}${guard}${ran}${missing.map((m) => m.id).join()}`} tone={!ran ? "info" : leaks ? "bad" : "good"}>
        {!all ? `${missing.map((m) => why[m.id]).join(" ")} Removing one leg is a guarantee; a guardrail is only a probability.`
          : !ran ? "Most useful agents have all three by default: an email assistant reads your mail (data), reads strangers' mail (untrusted) and can reply (a way out)."
          : guard ? "Better, but 2 leaks out of 20 is still a breach. Attackers only need to win once, and they can try thousands of times."
          : "Without any defence, most attacks work. Next: turn on the guardrail, then try removing a leg instead."}
      </Narrator>
    </div>
  );
}
