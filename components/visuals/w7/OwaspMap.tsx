"use client";
import { useState } from "react";
import { Narrator, VizHead } from "../kit";

const RISKS = [
  { code: "A01", name: "Broken Access Control", eg: "Changing /orders/1041 to /orders/1042 shows someone else's order. (SSRF lives here too.)" },
  { code: "A02", name: "Security Misconfiguration", eg: "Debug mode left on in production, showing stack traces to everyone." },
  { code: "A03", name: "Supply Chain Failures", eg: "A poisoned package version steals tokens when you run npm install." },
  { code: "A04", name: "Cryptographic Failures", eg: "Passwords stored as plain, unsalted MD5." },
  { code: "A05", name: "Injection", eg: "A search box that pastes your text straight into SQL." },
  { code: "A06", name: "Insecure Design", eg: "A 6-digit reset code with unlimited guesses allowed." },
  { code: "A07", name: "Authentication Failures", eg: "Accepting a token without checking it has expired." },
  { code: "A08", name: "Integrity Failures", eg: "Loading untrusted data with pickle, or installing an unsigned update." },
  { code: "A09", name: "Logging & Alerting Failures", eg: "Thousands of failed logins overnight and nobody notices." },
  { code: "A10", name: "Exceptional Conditions", eg: "The permission check crashes, and the code's fallback says 'let them in'." },
];
const QUIZ = [
  { s: "A login check throws an error on a weird token, and the code returns True “so the page loads”.", a: "A10" },
  { s: "A user edits the user_id in a request body and updates another person's profile.", a: "A01" },
  { s: "The API key for the payment provider is hard-coded and signs with MD5.", a: "A04" },
  { s: "Your build installs a dependency that was hijacked last night.", a: "A03" },
  { s: "A comment box saves <script> tags and shows them to every visitor.", a: "A05" },
];

export function OwaspMapVisual() {
  const [sel, setSel] = useState("A01");
  const [qi, setQi] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const r = RISKS.find((x) => x.code === sel)!;
  const q = QUIZ[qi];
  return (
    <div className="viz">
      <VizHead title="the OWASP Top 10 (2025)" how={<>Tap a tile to see what it means. Then try the quiz: which category is each story?</>} />
      <div className="vx-docs" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))" }}>
        {RISKS.map((x) => (
          <button key={x.code} type="button" onClick={() => { setSel(x.code); if (guess === null) setGuess(null); }}
            className={`vx-doc ${sel === x.code ? "pick" : ""}`} style={{ textAlign: "left", cursor: "pointer", font: "inherit", color: "inherit" }}>
            <b>{x.code}</b>{x.name}
          </button>
        ))}
      </div>
      <div className="vx-box"><span className="vx-h">{r.code} · {r.name}</span><span>e.g. {r.eg}</span></div>
      <div className="vx-box">
        <span className="vx-h">quiz {qi + 1}/{QUIZ.length}</span>
        <b>{q.s}</b>
        <div className="vx-row">
          <button type="button" className="btn sm yellow" onClick={() => setGuess(sel)}>It's {sel}</button>
          <button type="button" className="btn sm ghost" onClick={() => { setQi((i) => (i + 1) % QUIZ.length); setGuess(null); }}>Next story →</button>
          {guess && <span className={`vx-pill ${guess === q.a ? "good" : "bad"}`}>{guess === q.a ? "✓ right" : `✗ it's ${q.a}`}</span>}
        </div>
      </div>
      <Narrator k={`${qi}${guess}`} tone={!guess ? "info" : guess === q.a ? "good" : "bad"}>
        {!guess ? "Select the tile you think fits, then press “It's …”. New in 2025: supply chain (A03) and exceptional conditions (A10); injection dropped to #5."
          : guess === q.a ? `Yes: ${RISKS.find((x) => x.code === q.a)!.name}.` : `This one is ${q.a}, ${RISKS.find((x) => x.code === q.a)!.name}. Many bugs touch two categories; pick the root cause.`}
      </Narrator>
    </div>
  );
}
