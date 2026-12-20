"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";
import { cvssScore, rating, vector, type Cvss } from "./cvss";

const PRESETS: { id: string; label: string; m: Cvss; note: string }[] = [
  { id: "idor", label: "IDOR: read other users' orders", m: { AV: "N", AC: "L", PR: "L", UI: "N", S: "U", C: "H", I: "N", A: "N" }, note: "needs a login, then reads anyone's data" },
  { id: "reset", label: "Guessable reset code → any account", m: { AV: "N", AC: "L", PR: "N", UI: "N", S: "U", C: "H", I: "H", A: "N" }, note: "no login needed, full takeover" },
  { id: "contact", label: "No rate limit on the contact form", m: { AV: "N", AC: "L", PR: "N", UI: "N", S: "U", C: "N", I: "L", A: "N" }, note: "the same missing limit, protecting very little" },
  { id: "xss", label: "Stored XSS in comments", m: { AV: "N", AC: "L", PR: "L", UI: "R", S: "C", C: "L", I: "L", A: "N" }, note: "a victim must view the page" },
];
const ROWS: { k: keyof Cvss; name: string; tip: string; opts: { id: string; label: string }[] }[] = [
  { k: "AV", name: "Attack vector", tip: "Where the attacker must be: anywhere on the internet (Network) is worst.", opts: [{ id: "N", label: "Network" }, { id: "A", label: "Adjacent" }, { id: "L", label: "Local" }, { id: "P", label: "Physical" }] },
  { k: "AC", name: "Attack complexity", tip: "Low = works reliably without special conditions.", opts: [{ id: "L", label: "Low" }, { id: "H", label: "High" }] },
  { k: "PR", name: "Privileges required", tip: "Does the attacker need an account first? None is worst.", opts: [{ id: "N", label: "None" }, { id: "L", label: "Low" }, { id: "H", label: "High" }] },
  { k: "UI", name: "User interaction", tip: "Does a victim have to click or view something?", opts: [{ id: "N", label: "None" }, { id: "R", label: "Required" }] },
  { k: "S", name: "Scope", tip: "Changed = the damage reaches beyond the vulnerable component (e.g. into users' browsers).", opts: [{ id: "U", label: "Unchanged" }, { id: "C", label: "Changed" }] },
  { k: "C", name: "Confidentiality", tip: "How much secret data can be read.", opts: [{ id: "H", label: "High" }, { id: "L", label: "Low" }, { id: "N", label: "None" }] },
  { k: "I", name: "Integrity", tip: "How much data can be changed.", opts: [{ id: "H", label: "High" }, { id: "L", label: "Low" }, { id: "N", label: "None" }] },
  { k: "A", name: "Availability", tip: "How badly the service can be knocked over.", opts: [{ id: "H", label: "High" }, { id: "L", label: "Low" }, { id: "N", label: "None" }] },
];
const COL: Record<string, string> = { None: "var(--line-2)", Low: "var(--green)", Medium: "var(--yellow)", High: "var(--orange)", Critical: "var(--red)" };

export function CvssMeterVisual() {
  const [preset, setPreset] = useState("reset");
  const [m, setM] = useState<Cvss>(PRESETS[1].m);
  const score = cvssScore(m);
  const r = rating(score);
  const p = PRESETS.find((x) => x.id === preset);
  return (
    <div className="viz">
      <VizHead
        title="score a bug with CVSS 3.1"
        how={<>Start from a real-world-style bug, then change the eight{" "}
          <Tip tip="The Common Vulnerability Scoring System: eight facts about a bug combine into a 0–10 severity score.">CVSS</Tip> metrics and watch the score. Same weakness, different impact, different score.</>}
      />
      <Pick value={preset} set={(v) => { setPreset(v); setM(PRESETS.find((x) => x.id === v)!.m); }} options={PRESETS.map((x) => ({ id: x.id, label: x.label }))} />
      <div className="vx-table-wrap">
        <table className="vx-table">
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.k}>
                <th style={{ width: 150 }}><Tip tip={row.tip}>{row.name}</Tip></th>
                <td>
                  <div className="vx-row" style={{ gap: 4 }}>
                    {row.opts.map((o) => (
                      <button key={o.id} type="button" className={`scenario ${m[row.k] === o.id ? "on" : ""}`} aria-pressed={m[row.k] === o.id} style={{ padding: "2px 9px", fontSize: ".74rem" }}
                        onClick={() => { setM((x) => ({ ...x, [row.k]: o.id }) as Cvss); setPreset(""); }}>{o.label}</button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">base score</span>
          <span className="vx-big">{score.toFixed(1)} <span className="vx-pill" style={{ background: COL[r], color: r === "Medium" || r === "None" ? "#161513" : "#fff" }}>{r}</span></span>
          <div className="vx-meter" style={{ ["--c" as string]: COL[r] }}><i style={{ width: `${score * 10}%` }} /></div>
        </div>
        <div className="vx-box"><span className="vx-h">vector string</span><code style={{ fontSize: ".74rem", wordBreak: "break-all" }}>{vector(m)}</code></div>
      </div>
      <Narrator k={JSON.stringify(m)} tone={score >= 7 ? "bad" : "info"}>
        {p ? `${p.label}: ${p.note}. Score ${score.toFixed(1)} (${r}).` : `Now ${score.toFixed(1)} (${r}).`}{" "}
        {preset === "contact" ? "Compare with the reset-code preset: the same kind of flaw (no limit on attempts) is Critical when it protects account takeover." : "Argue the severity from the impact, not from how scary the bug feels."}
      </Narrator>
    </div>
  );
}
