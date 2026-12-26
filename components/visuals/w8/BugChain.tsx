"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

const LINKS = [
  { id: "idor", hole: "Any student record opens if you change its number", gain: "the attacker reads a librarian's record and finds a door code", alone: "“It only shows names and codes.”", fix: "check who owns the record", rate: "Low" },
  { id: "internal", hole: "The staff help page accepts that code and nothing else", gain: "the help page reveals the address of a private server", alone: "“Nobody outside knows the codes.”", fix: "ask staff to log in properly", rate: "Low" },
  { id: "ssrf", hole: "“Add a book cover from a link” fetches any address", gain: "the library's own server fetches the private page and hands it over", alone: "“It only downloads pictures.”", fix: "allow only known image sites", rate: "Medium" },
] as const;
type Id = (typeof LINKS)[number]["id"];

export function BugChainVisual() {
  const [fixed, setFixed] = useState<Record<Id, boolean>>({ idor: false, internal: false, ssrf: false });
  const stop = LINKS.findIndex((l) => fixed[l.id]);
  const reached = stop === -1 ? LINKS.length : stop;
  return (
    <div className="viz">
      <VizHead
        title="three small holes, one big leak"
        how={<>A made-up library site has three bugs that each look minor. Follow the attacker from top to bottom, then fix <b>one</b> and see how far they get. Joining bugs like this is called{" "}
          <Tip tip="Using what one bug gives you to reach the next one. The result can be far worse than any single bug.">chaining</Tip>.</>}
      />
      <div style={{ display: "grid", gap: 8 }}>
        {LINKS.map((l, i) => {
          const state = fixed[l.id] ? "good" : i < reached ? "bad" : "";
          return (
            <div key={l.id} className={`vx-box ${state}`} style={i > reached ? { opacity: .5 } : undefined}>
              <span className="vx-h">hole {i + 1} · on its own: {l.rate}</span>
              <b>{l.hole}</b>
              <small className="faint">{l.alone}</small>
              <span style={{ fontSize: ".84rem" }}>{fixed[l.id] ? `🔒 fixed: ${l.fix}` : i < reached ? `➜ ${l.gain}` : "never reached"}</span>
              <Toggle on={fixed[l.id]} set={(v) => setFixed((s) => ({ ...s, [l.id]: v }))}>fix this one</Toggle>
            </div>
          );
        })}
        <div className={`vx-box ${stop === -1 ? "bad" : "good"}`}><b>{stop === -1 ? "💥 the private server's passwords have leaked" : "🔒 the passwords are safe"}</b></div>
      </div>
      <Narrator k={JSON.stringify(fixed)} tone={stop === -1 ? "bad" : "good"}>
        {stop === -1 ? "Nobody did anything spectacular. Each hole handed over exactly what the next one needed."
          : Object.values(fixed).filter(Boolean).length === 1 ? `Fixing hole ${stop + 1} was enough to break this chain. The other two are still bugs, though, and a different chain could use them.`
          : "Several links fixed. That's the goal: if one check fails one day, another still stands in the way."}
      </Narrator>
    </div>
  );
}
