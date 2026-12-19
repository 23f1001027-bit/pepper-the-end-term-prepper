"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const APPS = ["Chat app", "Code editor", "Your agent", "Terminal AI", "Note app", "Browser AI"];
const TOOLS = ["GitHub", "Files", "Database", "Calendar", "Slack", "Drive", "Jira", "Maps"];

const STEPS = [
  { who: "client → server", msg: '{"method": "initialize", "params": {"protocolVersion": "…", "capabilities": {…}}}', say: "Handshake: both sides agree on the protocol version and what each supports." },
  { who: "client → server", msg: '{"method": "tools/list"}', say: "The app asks: what can you do?" },
  { who: "server → client", msg: '{"tools": [{"name": "create_issue", "description": "Open an issue in a repo", "inputSchema": {…}}]}', say: "The server replies with tool names, descriptions and schemas. These go to the model." },
  { who: "client → server", msg: '{"method": "tools/call", "params": {"name": "create_issue", "arguments": {"repo": "pepper", "title": "Fix typo"}}}', say: "The model decided to use a tool; the host's client sends the call." },
  { who: "server → client", msg: '{"content": [{"type": "text", "text": "Created issue #42"}]}', say: "The result comes back as content for the model to read. It's still untrusted text." },
];

export function McpPlugVisual() {
  const [a, setA] = useState(4);
  const [t, setT] = useState(5);
  const [mcp, setMcp] = useState(true);
  const [step, setStep] = useState(0);
  const [transport, setTransport] = useState<"stdio" | "http">("stdio");
  const W = 300, H = 210, ax = 40, tx = 260;
  const ay = (i: number) => 20 + (i * (H - 40)) / Math.max(1, a - 1);
  const ty = (i: number) => 20 + (i * (H - 40)) / Math.max(1, t - 1);
  const count = mcp ? a + t : a * t;
  return (
    <div className="viz">
      <VizHead
        title="one plug for every tool"
        how={<>Change how many AI apps and tools there are, and flip MCP on and off. Each line is a connector someone has to build and maintain.</>}
      />
      <div className="vx-cols">
        <label className="vx-box"><span className="vx-h">AI apps (hosts): {a}</span><input type="range" min={1} max={6} value={a} onChange={(e) => setA(+e.target.value)} /></label>
        <label className="vx-box"><span className="vx-h">tools / data sources: {t}</span><input type="range" min={1} max={8} value={t} onChange={(e) => setT(+e.target.value)} /></label>
      </div>
      <Pick value={mcp ? "on" : "off"} set={(v) => setMcp(v === "on")} options={[{ id: "off", label: "custom connector for every pair" }, { id: "on", label: "with MCP" }]} />
      <svg className="vx-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${count} integrations`} style={{ maxWidth: 520 }}>
        {mcp ? (
          <>
            {Array.from({ length: a }, (_, i) => <line key={`a${i}`} x1={ax + 34} y1={ay(i)} x2={W / 2 - 22} y2={H / 2} stroke="var(--teal)" strokeWidth={2} />)}
            {Array.from({ length: t }, (_, j) => <line key={`t${j}`} x1={W / 2 + 22} y1={H / 2} x2={tx - 30} y2={ty(j)} stroke="var(--teal)" strokeWidth={2} />)}
            <rect x={W / 2 - 24} y={H / 2 - 16} width={48} height={32} rx={8} fill="var(--teal)" stroke="var(--ink)" strokeWidth={2} />
            <text x={W / 2} y={H / 2 + 5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff">MCP</text>
          </>
        ) : (
          Array.from({ length: a }, (_, i) => Array.from({ length: t }, (_, j) => (
            <line key={`${i}-${j}`} x1={ax + 34} y1={ay(i)} x2={tx - 30} y2={ty(j)} stroke="var(--red)" strokeOpacity={0.55} strokeWidth={1.3} />
          )))
        )}
        {Array.from({ length: a }, (_, i) => <g key={`A${i}`}><rect x={ax - 36} y={ay(i) - 10} width={70} height={20} rx={6} fill="var(--paper-2)" stroke="var(--ink)" /><text x={ax - 1} y={ay(i) + 4} textAnchor="middle" fontSize={9}>{APPS[i]}</text></g>)}
        {Array.from({ length: t }, (_, j) => <g key={`T${j}`}><rect x={tx - 30} y={ty(j) - 10} width={60} height={20} rx={6} fill="var(--paper)" stroke="var(--ink)" /><text x={tx} y={ty(j) + 4} textAnchor="middle" fontSize={9}>{TOOLS[j]}</text></g>)}
      </svg>
      <div className="vx-row">
        <span className={`vx-pill ${mcp ? "good" : "bad"}`}>{count} integrations</span>
        <span className="faint mono" style={{ fontSize: ".72rem" }}>{mcp ? `${a} clients + ${t} servers` : `${a} apps × ${t} tools`}</span>
      </div>
      <div className="vx-box">
        <span className="vx-h">inside one connection ·{" "}
          <Tip tip="stdio: the host starts the server as a local program and talks through its input/output. HTTP: the server runs elsewhere, reached over the network (needs auth).">transport</Tip>
        </span>
        <Pick value={transport} set={setTransport} mono options={[{ id: "stdio", label: "stdio (local)" }, { id: "http", label: "HTTP (remote)" }]} />
        <div className="vx-flow">
          {STEPS.map((s, i) => <div key={i} className={`vx-step ${i === step ? "on" : i < step ? "good" : "off"}`} style={{ minWidth: 70 }}>{["initialize", "list tools", "tool list", "call tool", "result"][i]}<small>{s.who}</small></div>)}
        </div>
        <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>{transport === "stdio" ? "→ via the server process's stdin/stdout\n" : "→ POST https://mcp.example.com/mcp  (Authorization: Bearer …)\n"}{STEPS[step].msg}</pre>
        <div className="vx-row">
          <button type="button" className="btn sm yellow" onClick={() => setStep((s) => (s + 1) % STEPS.length)}>{step === STEPS.length - 1 ? "↺ start over" : "Next message ▸"}</button>
        </div>
      </div>
      <Narrator k={`${a}${t}${mcp}${step}${transport}`} tone={mcp ? "good" : "bad"}>
        {mcp ? <>{STEPS[step].say} {step === 0 && `With MCP, ${a + t} pieces of work instead of ${a * t}.`}</> : `${a * t} separate connectors to build, each slightly different, each to maintain. Every new tool means ${a} more.`}
      </Narrator>
    </div>
  );
}
