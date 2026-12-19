"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const FACTS = [
  { id: "lang", t: "Prefers replies in Tamil", kind: "good", why: "stable preference, stated by the user" },
  { id: "proj", t: "Working on the TDS Project 2 dashboard (since 2 Dec)", kind: "good", why: "useful context, with a date" },
  { id: "deadline", t: "Decided: deploy to Vercel, not Render", kind: "good", why: "a decision worth remembering" },
  { id: "otp", t: "OTP for login: 482913", kind: "secret", why: "a secret: never store" },
  { id: "weather", t: "It was raining in Chennai on Tuesday", kind: "junk", why: "one-off trivia, stale tomorrow" },
  { id: "guess", t: "User is probably a final-year student", kind: "junk", why: "a guess, not a fact" },
] as const;
type Id = (typeof FACTS)[number]["id"];
const LATER = [
  { q: "(next week) “where were we?”", need: "proj" as Id, good: "You were building the Project 2 dashboard and chose Vercel.", bad: "Sorry, I don't have any context about your work." },
  { q: "(next month) any question", need: "lang" as Id, good: "Replies in Tamil without being asked again.", bad: "Replies in English; the user has to repeat their preference." },
];

export function MemoryShelfVisual() {
  const [saved, setSaved] = useState<Set<Id>>(new Set(["otp", "weather"]));
  const toggle = (id: Id) => setSaved((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const bad = FACTS.filter((f) => saved.has(f.id) && f.kind !== "good");
  const missedGood = FACTS.filter((f) => !saved.has(f.id) && f.kind === "good");
  const secret = saved.has("otp");
  return (
    <div className="viz">
      <VizHead
        title="what should the agent remember?"
        how={<>During today's chat, the agent noticed six things. Click to put each one in{" "}
          <Tip tip="A store outside the model (a database or files). The agent writes facts there and searches them in later conversations.">long-term memory</Tip>, then see how later chats go.</>}
      />
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">noticed in today's chat (click to save)</span>
          {FACTS.map((f) => (
            <button key={f.id} type="button" className={`vx-doc ${saved.has(f.id) ? (f.kind === "good" ? "pick" : "bad") : ""}`} onClick={() => toggle(f.id)} aria-pressed={saved.has(f.id)} style={{ textAlign: "left", cursor: "pointer", font: "inherit", fontSize: ".8rem" }}>
              {saved.has(f.id) ? "💾 " : "＋ "}{f.t}
              {saved.has(f.id) && <span className="faint" style={{ display: "block", fontSize: ".7rem" }}>{f.why}</span>}
            </button>
          ))}
        </div>
        <div className="vx-box">
          <span className="vx-h">🗄 long-term memory ({saved.size})</span>
          {saved.size === 0 && <span className="faint">empty</span>}
          {FACTS.filter((f) => saved.has(f.id)).map((f) => <div key={f.id} className={`vx-check ${f.kind === "good" ? "ok" : "no"}`}><span className="mk">{f.kind === "good" ? "✓" : "!"}</span><span>{f.t}</span></div>)}
          <span className="vx-h" style={{ marginTop: 8 }}>later conversations</span>
          {LATER.map((l) => (
            <div key={l.q} className={`vx-check ${saved.has(l.need) ? "ok" : "no"}`}><span className="mk">{saved.has(l.need) ? "✓" : "✗"}</span><span><b className="mono" style={{ fontSize: ".7rem" }}>{l.q}</b><br />{saved.has(l.need) ? l.good : l.bad}</span></div>
          ))}
        </div>
      </div>
      <Narrator k={[...saved].sort().join()} tone={secret ? "bad" : bad.length ? "info" : missedGood.length ? "info" : "good"}>
        {secret
          ? "A one-time password is now sitting in long-term memory, where it could be shown back, logged or leaked later. Secrets never belong in memory."
          : bad.length
            ? `“${bad[0].t}” is clutter: ${bad[0].why}. Junk memories get retrieved later and confuse the agent.`
            : missedGood.length
              ? `Clean, but “${missedGood[0].t}” would have been useful later.`
              : "Just the stable, useful facts, with dates where they matter. Good memory is a short, curated notebook the user can inspect and delete."}
      </Narrator>
    </div>
  );
}
