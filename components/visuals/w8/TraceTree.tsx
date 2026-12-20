"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

type Span = { id: string; op: "invoke_agent" | "chat" | "execute_tool"; name: string; depth: number; s: number; d: number; tin?: number; tout?: number; tool?: string; arg?: string; secret?: boolean };
const SPANS: Span[] = [
  { id: "root", op: "invoke_agent", name: "trip-helper", depth: 0, s: 0, d: 9.6 },
  { id: "c1", op: "chat", name: "plan", depth: 1, s: 0.1, d: 1.1, tin: 820, tout: 140 },
  { id: "t1", op: "execute_tool", name: "search_trains", depth: 1, s: 1.3, d: 0.6, tool: "search_trains", arg: "from=Chennai to=Bengaluru date=2027-01-09" },
  { id: "c2", op: "chat", name: "read results", depth: 1, s: 2.0, d: 1.3, tin: 6400, tout: 210 },
  { id: "t2", op: "execute_tool", name: "fetch_page", depth: 1, s: 3.4, d: 4.2, tool: "fetch_page", arg: "url=https://example.travel/timetable.pdf" },
  { id: "c3", op: "chat", name: "draft reply", depth: 1, s: 7.7, d: 1.4, tin: 9800, tout: 380 },
  { id: "t3", op: "execute_tool", name: "save_note", depth: 1, s: 9.2, d: 0.3, tool: "save_note", arg: "text='Ticket for Priya, phone 98xxx-x4321, card ending 4417'", secret: true },
];
const TOTAL = 9.6;
const COLOR = { invoke_agent: "var(--ink)", chat: "var(--blue)", execute_tool: "var(--orange, #f08c2e)" } as const;

export function TraceTreeVisual() {
  const [sel, setSel] = useState("t2");
  const [redact, setRedact] = useState(false);
  const sp = SPANS.find((x) => x.id === sel)!;
  const tokens = SPANS.reduce((a, x) => a + (x.tin ?? 0) + (x.tout ?? 0), 0);
  const attrs: [string, string][] = [
    ["gen_ai.operation.name", sp.op],
    ["gen_ai.agent.name", "trip-helper"],
    ...(sp.op === "chat" ? [["gen_ai.request.model", "some-model-v2"], ["gen_ai.usage.input_tokens", String(sp.tin)], ["gen_ai.usage.output_tokens", String(sp.tout)]] as [string, string][] : []),
    ...(sp.tool ? [["gen_ai.tool.name", sp.tool], ["tool.arguments", sp.secret && redact ? "text='Ticket for [NAME], phone [PHONE], card ending [CARD]'" : sp.arg!]] as [string, string][] : []),
    ["duration", `${sp.d.toFixed(1)} s`],
  ];
  return (
    <div className="viz">
      <VizHead
        title="read an agent's trace"
        how={<>One run of a travel agent, recorded as{" "}
          <Tip tip="One timed step in a trace, like 'called the model' or 'ran a tool'. Spans nest inside a parent span for the whole run.">spans</Tip>. Click a bar to see what was recorded about that step.</>}
      />
      <div className="vx-gantt" role="list">
        {SPANS.map((x) => (
          <button key={x.id} type="button" role="listitem" className="vx-gantt-row" onClick={() => setSel(x.id)} aria-pressed={sel === x.id}
            style={{ background: sel === x.id ? "rgba(244,194,43,.25)" : "transparent", border: 0, padding: "2px 0", cursor: "pointer", textAlign: "left", font: "inherit", color: "inherit" }}>
            <span className="mono" style={{ paddingLeft: x.depth * 10, fontSize: ".68rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.name}</span>
            <span className="vx-gantt-track">
              <span className="vx-gantt-bar" style={{ left: `${(x.s / TOTAL) * 100}%`, width: `${Math.max(1.5, (x.d / TOTAL) * 100)}%`, ["--c" as string]: COLOR[x.op], opacity: x.depth ? 1 : 0.25 }} />
            </span>
          </button>
        ))}
        <div className="vx-gantt-row"><span /><div className="mono faint" style={{ fontSize: ".64rem", display: "flex", justifyContent: "space-between" }}><span>0 s</span><span>{(TOTAL / 2).toFixed(1)} s</span><span>{TOTAL} s</span></div></div>
      </div>
      <div className="vx-row" style={{ fontSize: ".72rem" }}>
        <span className="vx-pill"><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: COLOR.chat, marginRight: 5 }} />chat = a model call</span>
        <span className="vx-pill"><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: COLOR.execute_tool, marginRight: 5 }} />execute_tool = a tool call</span>
        <span className="vx-pill">total {TOTAL} s · {tokens.toLocaleString()} tokens</span>
      </div>
      <div className={`vx-box ${sp.secret && !redact ? "bad" : ""}`}>
        <span className="vx-h">span attributes · {sp.name}</span>
        <div className="vx-table-wrap">
          <table className="vx-table"><tbody>
            {attrs.map(([k, v]) => <tr key={k}><td className="mono" style={{ fontSize: ".7rem" }}>{k}</td><td className="mono" style={{ fontSize: ".7rem", wordBreak: "break-word" }}>{v}</td></tr>)}
          </tbody></table>
        </div>
      </div>
      <Toggle on={redact} set={setRedact}>redact personal data before storing traces</Toggle>
      <Narrator k={`${sel}${redact}`} tone={sp.secret && !redact ? "bad" : "info"}>
        {sp.id === "t2" ? "The slowest step isn't the model at all: fetching one PDF took 4.2 s, almost half the run. Without a trace you'd blame the model."
          : sp.id === "c3" ? "Input tokens grow with every step because each call re-reads everything so far. Tokens are your cost meter."
          : sp.secret ? (redact ? "Redacted before it's stored. Traces are logs: limit who can read them and delete them after a set time." : "Traces capture prompts and tool arguments, so they can quietly collect names, phone numbers and card details. Turn on redaction.")
          : sp.op === "invoke_agent" ? "The parent span covers the whole run. Every model call and tool call nests inside it, so you can replay exactly what the agent decided."
          : "Click the longest bar, then the last tool call."}
      </Narrator>
    </div>
  );
}
