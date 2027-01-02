"use client";
import { useState } from "react";
import type { Attempt, Mode } from "./attempt";

/** Inside a paper: start over, in the other mode or the same one. */
export function SwitchMode({ cur, minutes, answered, onPick, onClose }: { cur: Attempt; minutes: number; answered: number; onPick: (mode: Mode) => void; onClose: () => void }) {
  const other: Mode = cur.mode === "exam" ? "practice" : "exam";
  const [mode, setMode] = useState<Mode>(other);
  const name = (m: Mode) => (m === "exam" ? "timed" : "practice");
  const about = (m: Mode) => (m === "exam" ? `${minutes} minutes on the clock. Answers and reasons at the end.` : "No clock. Check each answer as you go.");
  return (
    <>
      <h2 className="serif">Switch mode or restart</h2>
      <div className="xm-switch" role="radiogroup" aria-label="Mode">
        {[other, cur.mode].map((m) => (
          <label key={m} className={mode === m ? "on" : ""}>
            <input type="radio" name="switch" checked={mode === m} onChange={() => setMode(m)} />
            <span><strong>{m === other ? `Switch to ${name(m)} mode` : `Restart in ${name(m)} mode`}</strong><small>{about(m)}</small></span>
          </label>
        ))}
      </div>
      <p className="xm-switch-warn">Either way, <strong>the paper starts again from question 1{answered > 0 && ` and your ${answered} answer${answered > 1 ? "s are" : " is"} cleared`}</strong>. Scores from papers you’ve already finished stay.</p>
      <div className="row end">
        <button type="button" className="btn ghost" autoFocus onClick={onClose}>Keep going</button>
        <button type="button" className="btn yellow" onClick={() => onPick(mode)}>{mode === other ? `Switch to ${name(mode)}` : "Restart"}</button>
      </div>
    </>
  );
}
