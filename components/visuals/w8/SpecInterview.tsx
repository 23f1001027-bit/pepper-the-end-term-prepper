"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Field = "count" | "colour" | "when";
type Val = { v: string; from: "chat" | "paper" };
const NAME: Record<Field, string> = { count: "how many", colour: "which colour", when: "needed by" };
const TRUE: Record<Field, string> = { count: "120", colour: "navy", when: "Thursday noon" };
const QS: { id: string; q: string; a: string; gives: Partial<Record<Field, Val>>; say: string }[] = [
  { id: "all", q: "Tell me everything about the T-shirts.", a: "Oh, you know. Nice ones! Like last year, but better.", gives: {}, say: "A huge question got a vague answer, and it still cost you one of your three." },
  { id: "count", q: "How many shirts do you need?", a: "Around a hundred, I think.", gives: { count: { v: "about 100", from: "chat" } }, say: "A number, but “around” and “I think” are warning signs. Is it written down anywhere?" },
  { id: "form", q: "Is there a signed order form or budget I can see?", a: "Yes, here. It says 120 shirts, navy.", gives: { count: { v: "120", from: "paper" }, colour: { v: "navy", from: "paper" } }, say: "The paper that actually decides things. It settles two answers at once, and beats anything said from memory." },
  { id: "colour", q: "Should they be black?", a: "Black sounds good!", gives: { colour: { v: "black", from: "chat" } }, say: "A leading question gets a polite yes. That isn't a requirement, it's your own guess coming back to you." },
  { id: "when", q: "What's the first moment someone has to be wearing one?", a: "The fest is on Friday… oh, but the volunteers rehearse on Thursday at noon.", gives: { when: { v: "Thursday noon", from: "chat" } }, say: "A specific question about a real moment uncovered a deadline the client had forgotten to mention." },
];
const MAX = 3;

export function SpecInterviewVisual() {
  const [asked, setAsked] = useState<string[]>([]);
  const spec: Partial<Record<Field, Val>> = {};
  for (const id of asked) for (const [k, v] of Object.entries(QS.find((x) => x.id === id)!.gives) as [Field, Val][]) if (spec[k]?.from !== "paper") spec[k] = v;
  const fields = Object.keys(NAME) as Field[];
  const right = fields.filter((f) => spec[f]?.v === TRUE[f]).length;
  const over = asked.length === MAX;
  const last = QS.find((x) => x.id === asked[asked.length - 1]);
  return (
    <div className="viz">
      <VizHead
        title="interview a vague client"
        how={<>“We need T-shirts for the fest. You know the sort.” You get <b>three questions</b> to fill in the order. Working out what someone really needs is called{" "}
          <Tip tip="Finding out what people really need, by asking well and checking it, before anyone starts building.">requirements elicitation</Tip>.</>}
      />
      <div style={{ display: "grid", gap: 6 }}>
        {QS.map((x) => (
          <button key={x.id} type="button" className={`scenario ${asked.includes(x.id) ? "on" : ""}`} style={{ textAlign: "left", whiteSpace: "normal" }} disabled={asked.includes(x.id) || over} onClick={() => setAsked((a) => [...a, x.id])}>{x.q}</button>
        ))}
      </div>
      {last && <div className="vx-box warn"><span className="vx-h">client</span><b>“{last.a}”</b></div>}
      <div className="vx-box">
        <span className="vx-h">your spec · {MAX - asked.length} question{MAX - asked.length === 1 ? "" : "s"} left</span>
        {fields.map((f) => (
          <div key={f} className={`vx-check ${over ? (spec[f]?.v === TRUE[f] ? "ok" : "no") : ""}`}>
            <span className="mk">{over ? (spec[f]?.v === TRUE[f] ? "✓" : "✗") : spec[f] ? "•" : "?"}</span>
            <span>{NAME[f]}: <b>{spec[f]?.v ?? "unknown"}</b>{spec[f] && <span className="faint"> · {spec[f]!.from === "paper" ? "from the signed form" : "said in the chat"}</span>}</span>
          </div>
        ))}
      </div>
      <div className="vx-row"><button type="button" className="btn sm ghost" onClick={() => setAsked([])}>↺ Start over</button></div>
      <Narrator k={asked.join()} tone={over ? (right === 3 ? "good" : "bad") : "info"}>
        {last ? last.say : "Pick your first question. Which one could settle the most?"}
        {over && (right === 3 ? " All three are right. Now the shirts can be made properly the first time." : ` Only ${right} of 3 ${right === 1 ? "is" : "are"} right. An agent would happily order the wrong shirts, very quickly.`)}
      </Narrator>
    </div>
  );
}
