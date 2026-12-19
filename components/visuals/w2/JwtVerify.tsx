"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Flaw = "tampered" | "issuer" | "audience" | "expired";
const FLAWS: { id: Flaw; label: string }[] = [
  { id: "tampered", label: "someone edited the email" },
  { id: "issuer", label: "issued by a stranger" },
  { id: "audience", label: "meant for another app" },
  { id: "expired", label: "expired an hour ago" },
];
const CHECKS: { id: Flaw; name: string; tip: string; ok: string; no: string }[] = [
  { id: "tampered", name: "signature", tip: "Checked with the provider's public key (from its JWKS). Any edit to the header or payload breaks it.", ok: "matches Google's public key", no: "doesn't match: the content was changed after signing" },
  { id: "issuer", name: "iss (issuer)", tip: "Who made the token. Must be the provider you trust.", ok: "accounts.google.com", no: "unknown issuer" },
  { id: "audience", name: "aud (audience)", tip: "Which app the token is for. Must be your own app's client ID.", ok: "your app's client ID", no: "another app's ID" },
  { id: "expired", name: "exp (expiry)", tip: "A time after which the token is no longer valid.", ok: "still valid", no: "already expired" },
];

export function JwtVerifyVisual() {
  const [flaws, setFlaws] = useState<Set<Flaw>>(new Set());
  const [last, setLast] = useState<Flaw | null>(null);
  const toggle = (f: Flaw) => { setFlaws((s) => { const n = new Set(s); if (n.has(f)) n.delete(f); else n.add(f); return n; }); setLast(f); };
  const firstFail = CHECKS.findIndex((c) => flaws.has(c.id));
  const ok = firstFail < 0;
  const payload = {
    iss: flaws.has("issuer") ? "https://evil-idp.example" : "https://accounts.google.com",
    aud: flaws.has("audience") ? "some-other-app.apps" : "my-app.apps",
    email: flaws.has("tampered") ? "admin@my-app.com" : "asha@example.com",
    exp: flaws.has("expired") ? "10:00 (an hour ago)" : "12:00 (in an hour)",
  };
  const say = ok
    ? "Every check passed: genuine signature, trusted issuer, meant for this app, not expired. Now the API can trust the email inside."
    : `Rejected at the “${CHECKS[firstFail].name}” check: ${CHECKS[firstFail].no}. The API replies 401 and never trusts the email.${flaws.has("tampered") && firstFail === 0 ? " Changing even one letter breaks the signature, which is why anyone can read a JWT but nobody can forge one." : ""}`;

  return (
    <div className="viz">
      <VizHead
        title="should the API trust this sign-in token?"
        how={<>Break the token in different ways. Watch which check catches it. A{" "}
          <Tip tip="JSON Web Token: header.payload.signature. Anyone can decode it; only the issuer can sign it.">JWT</Tip> is readable by anyone, so reading it proves nothing.</>}
      />
      <div className="scenarios">
        {FLAWS.map((f) => <button key={f.id} className={`scenario ${flaws.has(f.id) ? "on bad" : ""}`} onClick={() => toggle(f.id)} aria-pressed={flaws.has(f.id)}>{flaws.has(f.id) ? "✗ " : ""}{f.label}</button>)}
      </div>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">decoded payload (anyone can read this)</span>
          <pre className="vx-code">{JSON.stringify(payload, null, 2)}</pre>
        </div>
        <div className={`vx-box ${ok ? "good" : "bad"}`}>
          <span className="vx-h">the API's checks, in order</span>
          {CHECKS.map((c, i) => {
            const state = firstFail >= 0 && i > firstFail ? "skip" : flaws.has(c.id) ? "no" : "ok";
            return (
              <div key={c.id} className={`vx-check ${state}`}>
                <span className="mk" aria-hidden>{state === "ok" ? "✓" : state === "no" ? "✗" : "·"}</span>
                <span><strong><Tip tip={c.tip}>{c.name}</Tip></strong>: {state === "skip" ? "not reached" : state === "ok" ? c.ok : c.no}</span>
              </div>
            );
          })}
          <span className={`vx-pill ${ok ? "good" : "bad"}`}>{ok ? "200 · signed in as asha@example.com" : "401 · token rejected"}</span>
        </div>
      </div>
      <Narrator k={`${[...flaws].join()}${last}`} tone={ok ? "good" : "bad"}>{say}</Narrator>
    </div>
  );
}
