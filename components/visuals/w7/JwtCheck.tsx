"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

type Tok = { id: string; label: string; alg: string; sig: boolean; exp: boolean; aud: boolean; iss: boolean; early?: boolean; note: string };
const TOKENS: Tok[] = [
  { id: "good", label: "a genuine, fresh token", alg: "HS256", sig: true, exp: true, aud: true, iss: true, note: "" },
  { id: "expired", label: "genuine but expired", alg: "HS256", sig: true, exp: false, aud: true, iss: true, note: "exp was yesterday" },
  { id: "aud", label: "genuine, but for another app", alg: "HS256", sig: true, exp: true, aud: false, iss: true, note: "aud: shop.example" },
  { id: "forged", label: "payload edited to role: admin", alg: "HS256", sig: false, exp: true, aud: true, iss: true, note: "signature no longer matches" },
  { id: "none", label: "alg: none (no signature at all)", alg: "none", sig: false, exp: true, aud: true, iss: true, note: "header says: don't check me" },
  { id: "iss", label: "signed by a different issuer", alg: "HS256", sig: false, exp: true, aud: true, iss: false, note: "iss: evil.example" },
  { id: "early", label: "genuine, but starts tomorrow", alg: "HS256", sig: true, exp: true, aud: true, iss: true, early: true, note: "nbf (not before) is tomorrow" },
];
const CHECKS = [
  { id: "sig", label: "verify the signature" },
  { id: "alg", label: "allow only HS256 (ignore the header's choice)" },
  { id: "exp", label: "check exp (not expired)" },
  { id: "aud", label: "check aud (meant for us)" },
  { id: "iss", label: "check iss (right issuer)" },
  { id: "nbf", label: "check nbf (already started)" },
] as const;
type C = (typeof CHECKS)[number]["id"];

export function JwtCheckVisual() {
  const [tok, setTok] = useState("forged");
  const [on, setOn] = useState<Record<C, boolean>>({ sig: false, alg: false, exp: false, aud: false, iss: false, nbf: false });
  const t = TOKENS.find((x) => x.id === tok)!;
  // Why each token would be refused, given the checks that are on.
  const reasons: string[] = [];
  if (on.alg && t.alg !== "HS256") reasons.push("algorithm not allowed");
  // Without a fixed algorithm, a naive verifier follows the header: alg 'none' means "no signature to check".
  const sigChecked = on.sig && (on.alg || t.alg !== "none");
  if (sigChecked && !t.sig) reasons.push("signature invalid");
  if (on.exp && !t.exp) reasons.push("expired");
  if (on.aud && !t.aud) reasons.push("wrong audience");
  if (on.iss && !t.iss) reasons.push("wrong issuer");
  if (on.nbf && t.early) reasons.push("not valid yet");
  const accepted = reasons.length === 0;
  const shouldAccept = t.id === "good";
  const all = Object.values(on).every(Boolean);
  return (
    <div className="viz">
      <VizHead
        title="decode is not verify"
        how={<>Pick a token, then turn on the checks your API runs. Anyone can <b>decode</b> a{" "}
          <Tip tip="JSON Web Token: header.payload.signature. The first two parts are just Base64, readable by anyone. The signature proves who made it.">JWT</Tip>; only <b>verifying</b> it keeps you safe.</>}
      />
      <div className="vx-box"><span className="vx-h">incoming token</span>
        <Pick value={tok} set={setTok} options={TOKENS.map((x) => ({ id: x.id, label: x.label }))} />
        <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>
          {`header  {"alg":"${t.alg}"}\npayload {"sub":"ben","role":"${t.id === "forged" ? "admin" : "user"}","aud":"${t.aud ? "api.birch.example" : "shop.example"}","iss":"${t.iss ? "login.birch.example" : "evil.example"}","exp":${t.early ? "next week" : t.exp ? "tomorrow" : "yesterday"}${t.early ? `,"nbf":tomorrow` : ""}}`}
          {t.note && <span className="err">{`\n# ${t.note}`}</span>}
        </pre>
      </div>
      <div className="vx-row">
        {CHECKS.map((c) => (
          <button key={c.id} type="button" className={`scenario ${on[c.id] ? "on" : ""}`} aria-pressed={on[c.id]} onClick={() => setOn((o) => ({ ...o, [c.id]: !o[c.id] }))}>
            {on[c.id] ? "✓" : "○"} {c.label}
          </button>
        ))}
      </div>
      <div className={`vx-box ${accepted === shouldAccept ? "good" : "bad"}`}>
        <span className="vx-h">API decision</span>
        <b>{accepted ? "✅ accepted" : `⛔ 401 refused: ${reasons.join(", ")}`}</b>
      </div>
      <Narrator k={`${tok}${JSON.stringify(on)}`} tone={accepted === shouldAccept ? "good" : "bad"}>
        {accepted && !shouldAccept
          ? tok === "none" && on.sig ? "You turned on signature checks, but the token's own header said 'none', and a verifier that trusts the header skips them. Fix the allowed algorithm yourself."
            : "A bad token got in. Each missing check is a door: switch on the one that matches this token's problem."
          : !accepted && shouldAccept ? "Refused a good token?"
          : all ? "All six checks on: only the genuine, fresh, correctly addressed token gets through. Also: never put secrets in the payload; anyone can read it."
          : shouldAccept ? "The genuine token passes. Now try the bad ones and see which checks you actually need."
          : `Correctly refused (${reasons.join(", ")}). Try the other bad tokens: each needs a different check.`}
      </Narrator>
    </div>
  );
}
