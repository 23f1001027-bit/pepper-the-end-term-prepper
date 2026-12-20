"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const ROWS = [
  { email: "asha@mail.in", city: "Pune", spend: 1200 },
  { email: "ravi@mail.in", city: "Delhi", spend: 450 },
  { email: "asha@mail.in", city: "Pune", spend: 300 },
  { email: "meera@mail.in", city: "Kochi", spend: 980 },
];
// Tiny stand-in for a salted hash, just for display (the real thing would be HMAC-SHA256 with a secret salt).
const pseudo = (s: string) => { let h = 7; for (const c of "salt:" + s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return "u_" + h.toString(16).slice(0, 6); };
type Mode = "raw" | "drop" | "pseudo";

export function PseudonymiseVisual() {
  const [mode, setMode] = useState<Mode>("raw");
  const [attack, setAttack] = useState(false);
  return (
    <div className="viz">
      <VizHead
        title="share data without sharing people"
        how={<>You want to share spending data with an analyst. Choose how to handle the email column. Then see what someone holding the{" "}
          <Tip tip="A secret value mixed into each id before hashing, so outsiders can't recompute the ids from a list of emails.">salt</Tip> can do.</>}
      />
      <Pick value={mode} set={(v) => { setMode(v); setAttack(false); }} options={[{ id: "raw", label: "share as is" }, { id: "drop", label: "drop the email" }, { id: "pseudo", label: "replace with a salted hash" }]} />
      <div className="vx-table-wrap">
        <table className="vx-table">
          <thead><tr><th>{mode === "raw" ? "email" : mode === "pseudo" ? "user id" : "—"}</th><th>city</th><th>spend ₹</th></tr></thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={i}>
                <td className={mode === "drop" ? "none" : "mono"}>{mode === "raw" ? r.email : mode === "pseudo" ? (attack ? `${pseudo(r.email)} = ${r.email}` : pseudo(r.email)) : "(removed)"}</td>
                <td>{r.city}</td><td>{r.spend}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="vx-cols">
        <div className={`vx-box ${mode === "drop" ? "bad" : "good"}`}><span className="vx-h">can the analyst count per customer?</span><b>{mode === "drop" ? "No: Asha's two orders look like two people" : "Yes"}</b></div>
        <div className={`vx-box ${mode === "raw" ? "bad" : mode === "pseudo" ? "warn" : "good"}`}><span className="vx-h">personal data exposed?</span><b>{mode === "raw" ? "Yes: every email" : mode === "pseudo" ? "Still personal data (see below)" : "Much less"}</b></div>
      </div>
      {mode === "pseudo" && <button type="button" className="btn sm ghost" onClick={() => setAttack(true)}>Someone has the salt and a list of emails…</button>}
      <Narrator k={`${mode}${attack}`} tone={mode === "raw" || attack ? "bad" : "good"}>
        {mode === "raw" ? "Collect and share only what's needed. Emails aren't needed to analyse spending."
          : mode === "drop" ? "Safest, but you lose the ability to count per customer. Sometimes that's fine; ask what you actually need."
          : attack ? "With the salt, anyone can re-hash a list of emails and match them back. A pseudonym is NOT anonymous: treat it as personal data, and never publish the salt."
          : "The same person always gets the same id, so counting and joining still work, without emails in the file."}
      </Narrator>
    </div>
  );
}
