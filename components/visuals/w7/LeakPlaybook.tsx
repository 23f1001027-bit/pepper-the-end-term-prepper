"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const STEPS = [
  { id: "rotate", label: "Revoke or rotate the key", why: "A revoked key is worthless to whoever copied it." },
  { id: "logs", label: "Check the provider's usage logs", why: "Find out whether anyone already used it." },
  { id: "cap", label: "Put a spend cap on the new key", why: "If it happens again, the damage has a ceiling." },
  { id: "history", label: "Remove it from git history", why: "Stops scanners re-alerting. Not a fix on its own." },
  { id: "scan", label: "Add secret scanning / push protection", why: "So the next leak is blocked before it's pushed." },
];
const TRAP = { id: "delete", label: "Delete the commit and push again" };
// Shuffled order on screen so the right order isn't given away.
const SHOWN = [STEPS[3], TRAP, STEPS[1], STEPS[4], STEPS[0], STEPS[2]];

export function LeakPlaybookVisual() {
  const [seq, setSeq] = useState<string[]>([]);
  const [minutes, setMinutes] = useState(0);
  const firstWrong = seq.findIndex((s, i) => s !== STEPS[i]?.id);
  const usedTrap = seq.includes("delete");
  const done = seq.length === STEPS.length && firstWrong === -1;
  const pick = (id: string) => {
    if (seq.includes(id) || done) return;
    setSeq((s) => [...s, id]);
    setMinutes((m) => m + (id === "rotate" ? 2 : 6));
  };
  const keyAlive = !seq.includes("rotate");
  return (
    <div className="viz">
      <VizHead
        title="you pushed an API key. now what?"
        how={<>Click the steps in the order you&apos;d do them. Bots scan public repos and can copy a{" "}
          <Tip tip="Anything that proves who you are or lets you spend money: API keys, tokens, passwords, private keys.">secret</Tip> within minutes, so the clock is running.</>}
      />
      <div className="vx-row">
        {SHOWN.map((s) => (
          <button key={s.id} type="button" disabled={seq.includes(s.id) || done} className={`scenario ${seq.includes(s.id) ? "on" : ""}`} onClick={() => pick(s.id)}>
            {seq.includes(s.id) ? `${seq.indexOf(s.id) + 1}. ` : ""}{s.label}
          </button>
        ))}
      </div>
      <div className="vx-cols">
        <div className={`vx-box ${keyAlive ? "bad" : "good"}`}>
          <span className="vx-h">the leaked key, {minutes} min later</span>
          <b>{keyAlive ? (minutes >= 4 ? "🔓 still active — already copied by a scanner bot" : "🔓 still active") : "🔒 revoked: copies are worthless"}</b>
        </div>
        <div className="vx-box">
          <span className="vx-h">your playbook so far</span>
          {seq.length === 0 ? <small className="faint">(empty)</small> : seq.map((id, i) => {
            const s = [...STEPS, TRAP].find((x) => x.id === id)!;
            const ok = id === STEPS[i]?.id;
            return <div key={id} className={`vx-check ${ok ? "ok" : "no"}`}><span className="mk">{ok ? "✓" : "✗"}</span><span style={{ fontSize: ".8rem" }}>{i + 1}. {s.label}</span></div>;
          })}
        </div>
      </div>
      <div className="vx-row"><button type="button" className="btn sm ghost" onClick={() => { setSeq([]); setMinutes(0); }}>↺ Start over</button></div>
      <Narrator k={seq.join()} tone={done ? "good" : usedTrap || firstWrong !== -1 ? "bad" : "info"}>
        {usedTrap ? "Deleting the commit doesn't un-leak anything: it's still in history, in forks, and in the copies bots already made. Revoke first."
          : firstWrong !== -1 ? `Not quite: step ${firstWrong + 1} should be “${STEPS[firstWrong].label}”. ${STEPS[firstWrong].why}`
          : done ? "That's the playbook: revoke → check logs → cap spend → clean history → add scanning. The first step matters most, because everything else assumes the key is already copied."
          : seq.length ? `Good. ${STEPS[seq.length - 1].why}` : "Where do you start?"}
      </Narrator>
    </div>
  );
}
