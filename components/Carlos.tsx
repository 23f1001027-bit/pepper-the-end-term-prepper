"use client";
import { useState } from "react";
import { K } from "@/lib/progress";
import { usePepper } from "./PepperProvider";

/**
 * Carlos, the site doggo. He lives in the end-term countdown panel on the
 * home page and nowhere else. Hover to make him peek out, click to say hi.
 */
const WOOFS = [
  "Woof! I'm Carlos, the site doggo. 🐾",
  "I guard the countdown. Nobody touches the countdown.",
  "Have you had water today? Woof.",
  "I can't read code, but I believe in you.",
  "Sit. Stay. Revise. Good human.",
  "I buried a bone in /tmp. It's gone now.",
  "My favourite HTTP status is 200 treats.",
  "Belly rubs are not rate-limited.",
  "I chased my tail in a loop. Forgot the exit condition.",
  "You found me! Our secret. 🤫",
];

export function Carlos() {
  const { progress, setProgress } = usePepper();
  const [i, setI] = useState(-1);
  const [pets, setPets] = useState(0);
  const talking = i >= 0;
  const say = pets >= 5 && i === 0 ? `That's ${pets} pets. Best human ever. 🐶` : WOOFS[i] ?? "";
  return (
    <div className={`carlos ${talking ? "out" : ""}`}>
      {talking && <div key={`${i}-${pets}`} className="carlos-says" role="status">{say}</div>}
      <button
        type="button"
        className="carlos-btn"
        aria-label={talking ? "Pet Carlos again" : "A small dog is peeking out. Say hi?"}
        title={talking ? "" : "?"}
        onClick={() => { if (!progress[K.carlos]) setProgress(K.carlos, { found: true }); setPets((p) => p + 1); setI((x) => (x + 1) % WOOFS.length); }}
      >
        <svg viewBox="0 0 120 100" width="96" height="80" aria-hidden>
          <g className="carlos-tail"><path d="M98 70 q16 -6 14 -24" stroke="#8a5a32" strokeWidth="8" fill="none" strokeLinecap="round" /></g>
          <ellipse cx="62" cy="86" rx="38" ry="22" fill="#b67a45" stroke="#161513" strokeWidth="3" />
          <ellipse cx="62" cy="90" rx="18" ry="12" fill="#f1dcc0" />
          <g className="carlos-head">
            <path d="M28 30 q-16 4 -12 34 q8 4 14 -6z" fill="#7a4a26" stroke="#161513" strokeWidth="3" strokeLinejoin="round" />
            <path d="M92 30 q16 4 12 34 q-8 4 -14 -6z" fill="#7a4a26" stroke="#161513" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="60" cy="42" rx="32" ry="28" fill="#b67a45" stroke="#161513" strokeWidth="3" />
            <ellipse cx="60" cy="54" rx="16" ry="11" fill="#f1dcc0" />
            <circle cx="48" cy="38" r="4.5" fill="#161513" /><circle cx="72" cy="38" r="4.5" fill="#161513" />
            <circle cx="49.5" cy="36.5" r="1.5" fill="#fff" /><circle cx="73.5" cy="36.5" r="1.5" fill="#fff" />
            <ellipse cx="60" cy="49" rx="6" ry="4.5" fill="#161513" />
            <path d="M54 57 q6 5 12 0" stroke="#161513" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {talking && <path d="M57 59 q3 9 6 0" fill="#f05aa5" stroke="#161513" strokeWidth="2" />}
          </g>
        </svg>
      </button>
    </div>
  );
}
