"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const DEFS = {
  vague: {
    label: "vague",
    def: `{
  "name": "process",
  "description": "processes data",
  "parameters": { "data": "string" }
}`,
    read: { call: 'process(data="my orders from last week that are open")', result: 'Error: invalid input', ok: false, reply: "Sorry, something went wrong. You have no open orders. 🙂" },
    say: "The model can't tell what “process” does or what “data” should look like, so it guesses. The tool fails with a useless error, and the model covers it up with a made-up answer.",
  },
  clear: {
    label: "clear name + description",
    def: `{
  "name": "search_orders",
  "description": "Find the user's orders. Use for any question about
                  order status or history.",
  "parameters": { "status": "string", "since": "string" }
}`,
    read: { call: 'search_orders(status="pending", since="last week")', result: 'Error: invalid input', ok: false, reply: "I couldn't look that up right now." },
    say: "Now the model picks the right tool. But “status” and “since” are free text, so it invents “pending” and “last week”, which your code rejects with an unhelpful error.",
  },
  strict: {
    label: "+ typed inputs & helpful errors",
    def: `{
  "name": "search_orders",
  "description": "Find the user's orders. Use for any question about
                  order status or history.",
  "parameters": {
    "status": { "enum": ["open", "shipped", "delivered", "cancelled"] },
    "since":  { "type": "string", "format": "date", "example": "2026-12-12" }
  }
}`,
    read: { call: 'search_orders(status="open", since="2026-12-12")', result: '[#A-1041 open ₹899, #A-1052 open ₹2,340, #A-1060 open ₹450]', ok: true, reply: "You have 3 open orders from last week: A-1041, A-1052 and A-1060." },
    say: "Allowed values and a date format leave nothing to guess. (And if a call still fails, an error like “since must be YYYY-MM-DD” tells the model exactly how to fix it.)",
  },
} as const;
type D = keyof typeof DEFS;

export function ToolContractVisual() {
  const [d, setD] = useState<D>("vague");
  const [req, setReq] = useState<"read" | "write">("read");
  const [confirm, setConfirm] = useState(false);
  const x = DEFS[d];
  const write = req === "write";
  return (
    <div className="viz">
      <VizHead
        title="what the model sees is all it knows"
        how={<>The model never sees your code, only the tool's{" "}
          <Tip tip="Name, description and input schema: the contract between the model and your code.">definition</Tip>. Improve the definition and watch the call it makes.</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">user says</span><Pick value={req} set={setReq} options={[{ id: "read", label: "“show my open orders from last week”" }, { id: "write", label: "“cancel all of them”" }]} /></div>
        <div className="vx-box"><span className="vx-h">tool definition</span><Pick value={d} set={setD} options={(Object.keys(DEFS) as D[]).map((k) => ({ id: k, label: DEFS[k].label }))} /></div>
      </div>
      {!write ? (
        <>
          <div className="vx-cols">
            <pre className="vx-code">{x.def}</pre>
            <div className="vx-box">
              <span className="vx-h">model's call</span>
              <code className="vx-doc mono" style={{ display: "block" }}>{x.read.call}</code>
              <span className="vx-h">your code returns</span>
              <code className={`vx-doc ${x.read.ok ? "pick" : "bad"} mono`} style={{ display: "block" }}>{x.read.result}</code>
              <span className="vx-h">reply to user</span>
              <span>{x.read.reply}</span>
            </div>
          </div>
          <Narrator k={`${d}r`} tone={x.read.ok ? "good" : "bad"}>{x.say}</Narrator>
        </>
      ) : (
        <>
          <span className="vx-row"><Toggle on={confirm} set={setConfirm}>cancel_order needs user confirmation (enforced in code)</Toggle><Tip tip="A rule in your code: write tools that change or delete things only run after the user confirms the exact action.">what’s this?</Tip></span>
          <div className="vx-flow">
            <div className="vx-step on">model wants<small>cancel_order × 3</small></div>
            <span className="vx-arrow">→</span>
            <div className={`vx-step ${confirm ? "on" : "off"}`}>✋ confirm?<small>{confirm ? "“Cancel A-1041, A-1052, A-1060 (₹3,689)?”" : "skipped"}</small></div>
            <span className="vx-arrow">→</span>
            <div className={`vx-step ${confirm ? "good" : "bad"}`}>result<small>{confirm ? "only after “yes”" : "3 orders cancelled instantly"}</small></div>
          </div>
          <Narrator k={`w${confirm}`} tone={confirm ? "good" : "bad"}>
            {confirm
              ? "Read tools (search) are safe to run freely. Write tools (cancel, pay, delete) pause for an explicit yes, showing exactly what will happen."
              : "“Them” was ambiguous, and the model acted on its best guess. Write actions are hard to undo, so they shouldn't run on a guess."}
          </Narrator>
        </>
      )}
    </div>
  );
}
