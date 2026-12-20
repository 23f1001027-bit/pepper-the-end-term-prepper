"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const ITEMS: { t: string; ok: boolean; why: string }[] = [
  { t: "Juice Shop running on my own laptop", ok: true, why: "Built to be attacked, and it's yours." },
  { t: "My own project's API", ok: true, why: "You own it." },
  { t: "A deliberately broken TLS test site made for practice", ok: true, why: "Sites like that exist exactly for this." },
  { t: "A bug-bounty program's listed domains, using allowed techniques", ok: true, why: "In scope, under its published rules." },
  { t: "The course's exam website", ok: false, why: "Never. Not yours, and no permission." },
  { t: "A classmate's deployed app", ok: false, why: "You don't own it. Even friendly testing needs explicit permission." },
  { t: "A shop site that 'looks obviously vulnerable'", ok: false, why: "Looking vulnerable isn't permission. No program, no testing." },
  { t: "Flooding an in-scope bounty target until it slows down", ok: false, why: "Denial of service is banned even inside scope." },
];

export function ScopeCheckVisual() {
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const done = Object.keys(ans).length === ITEMS.length;
  const wrong = ITEMS.filter((it, i) => i in ans && ans[i] !== it.ok).length;
  return (
    <div className="viz">
      <VizHead
        title="may I test this?"
        how={<>For each target, decide: allowed or not? The one rule: test only what you own, what the course gives you, or what a{" "}
          <Tip tip="A company's published invitation to find bugs in specific systems (its scope), under specific rules, usually for a reward.">bug-bounty program</Tip> explicitly puts in scope.</>}
      />
      <div style={{ display: "grid", gap: 6 }}>
        {ITEMS.map((it, i) => {
          const a = ans[i];
          const shown = i in ans;
          return (
            <div key={i} className={`vx-doc ${!shown ? "" : a === it.ok ? "pick" : "bad"}`} style={{ display: "grid", gap: 6 }}>
              <span>{it.t}</span>
              <div className="vx-row">
                <button type="button" className={`scenario ${a === true ? "on" : ""}`} aria-pressed={a === true} onClick={() => setAns((s) => ({ ...s, [i]: true }))}>✅ allowed</button>
                <button type="button" className={`scenario ${a === false ? "on" : ""}`} aria-pressed={a === false} onClick={() => setAns((s) => ({ ...s, [i]: false }))}>⛔ not allowed</button>
                {shown && <small className="faint">{a === it.ok ? "✓ " : `✗ actually ${it.ok ? "allowed" : "not allowed"}: `}{it.why}</small>}
              </div>
            </div>
          );
        })}
      </div>
      <Narrator k={`${Object.keys(ans).length}${wrong}`} tone={!done ? "info" : wrong ? "bad" : "good"}>
        {!done ? "Unauthorised testing can be a crime, not just bad manners. “I was only testing” is not a defence."
          : wrong ? `${wrong} to rethink. When in doubt, don't. Ask first.`
          : "All correct. And if you ever stumble on a real bug: stop, note the minimum, report it privately, and wait for the fix."}
      </Narrator>
    </div>
  );
}
