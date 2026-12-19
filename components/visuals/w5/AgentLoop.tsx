"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

type Node = "think" | "act" | "observe" | "wait" | "stop";
type Step = { node: Node; text: string; say: string };
type Mode = "chat" | "suggest" | "ask" | "alone";

function script(mode: Mode, approved: boolean | null): Step[] {
  if (mode === "chat") return [
    { node: "think", text: "Reply in one go.", say: "A chatbot gets one turn. It can't look anything up or act." },
    { node: "stop", text: "“Trains to Chennai usually cost ₹400–₹1,200. Check the railway website to book.”", say: "Helpful-sounding, but no real prices, and nothing got booked. The work is still yours." },
  ];
  const s: Step[] = [
    { node: "think", text: "Goal: cheapest train to Chennai next Friday. I need the options first.", say: "The agent plans its next step towards the goal." },
    { node: "act", text: "search_trains(from=\"Bengaluru\", to=\"Chennai\", date=\"2027-01-08\")", say: "It calls a read tool. Your code runs it, not the model." },
    { node: "observe", text: "3 trains: 06:10 ₹420 · 14:30 ₹560 · 21:00 ₹1,100", say: "The tool result goes back into the conversation." },
    { node: "think", text: "Cheapest is 06:10 at ₹420. Booking spends money, so check my permissions.", say: "New information, new decision. Booking is a write action, so autonomy matters here." },
  ];
  if (mode === "suggest") s.push({ node: "stop", text: "Suggest: “Book the 06:10 for ₹420?” (no action taken)", say: "Suggest-only: the agent did the research; a human does the booking." });
  else if (mode === "ask" && approved === null) s.push({ node: "wait", text: "Waiting for your approval to spend ₹420…", say: "Ask-first: the loop pauses at the risky step until a person decides." });
  else if (mode === "ask" && approved === false) s.push({ node: "stop", text: "You declined. Nothing booked.", say: "Declining stops the loop cleanly. A human stays in control of the money." });
  else {
    s.push(
      { node: "act", text: "book_ticket(train=\"06:10\", fare=420)", say: mode === "alone" ? "Acting alone, it books straight away. Fine for cheap, reversible actions with a spending cap; scary without one." : "Approved, so it books." },
      { node: "observe", text: "Booked. PNR 482-1193, seat B2-34.", say: "It checks the result instead of assuming success." },
      { node: "stop", text: "Goal met: “Booked the 06:10 train for ₹420. PNR 482-1193.”", say: "Stop condition reached: the goal is done, so the loop ends." },
    );
  }
  return s;
}

const POS: Record<Node, { x: number; y: number; label: string }> = {
  think: { x: 150, y: 34, label: "🧠 think" },
  act: { x: 252, y: 126, label: "🛠 act" },
  observe: { x: 48, y: 126, label: "👀 observe" },
  wait: { x: 252, y: 200, label: "✋ wait" },
  stop: { x: 150, y: 200, label: "🏁 stop" },
};

export function AgentLoopVisual() {
  const [mode, setMode] = useState<Mode>("ask");
  const [approved, setApproved] = useState<boolean | null>(null);
  const [n, setN] = useState(1);
  const steps = script(mode, approved);
  const shown = steps.slice(0, n);
  const cur = shown[shown.length - 1];
  const done = n >= steps.length;
  const reset = (m: Mode) => { setMode(m); setApproved(null); setN(1); };
  return (
    <div className="viz">
      <VizHead
        title="chatbot vs agent"
        how={<>Task: “Book me the cheapest train to Chennai next Friday.” Choose an{" "}
          <Tip tip="How much the agent may do without a person approving it.">autonomy level</Tip>, then press Next step.</>}
      />
      <Pick value={mode} set={reset} options={[{ id: "chat", label: "chatbot" }, { id: "suggest", label: "agent: suggest only" }, { id: "ask", label: "agent: ask before acting" }, { id: "alone", label: "agent: acts alone" }]} />
      <div className="vx-cols">
        <svg className="vx-svg" viewBox="0 0 300 232" role="img" aria-label={`Agent loop, currently at ${cur.node}`} style={{ maxWidth: 360 }}>
          <defs><marker id="al-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink-3)" /></marker></defs>
          <path d="M175 46 Q240 60 248 104" fill="none" stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#al-arr)" />
          <path d="M222 132 L82 132" fill="none" stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#al-arr)" />
          <path d="M52 104 Q60 60 122 44" fill="none" stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#al-arr)" />
          <path d="M150 52 L150 180" fill="none" stroke="var(--ink-3)" strokeWidth={1.5} strokeDasharray="4 4" markerEnd="url(#al-arr)" />
          {(Object.keys(POS) as Node[]).filter((k) => k !== "wait" || mode === "ask").map((k) => {
            const p = POS[k]; const on = cur.node === k;
            return (
              <g key={k}>
                <rect x={p.x - 44} y={p.y - 16} width={88} height={32} rx={10} fill={on ? (k === "stop" ? "var(--green)" : "var(--yellow)") : "var(--paper-2)"} stroke="var(--ink)" strokeWidth={on ? 2.5 : 1.2} className="vx-node" />
                <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize={12} fontWeight={700} fill={on && k === "stop" ? "#fff" : "#161513"}>{p.label}</text>
              </g>
            );
          })}
          <text x={150} y={92} textAnchor="middle" fontSize={10} fill="var(--ink-2)" fontFamily="var(--f-mono)">step {Math.min(n, steps.length)} · {shown.filter((s) => s.node === "act").length} tool calls</text>
        </svg>
        <div className="vx-box">
          <span className="vx-h">run log</span>
          <div className="vx-log" style={{ maxHeight: 200 }}>
            {shown.map((s, i) => <div key={i} className={s.node === "act" ? "warn" : s.node === "wait" ? "err" : ""}><b>{s.node}:</b> {s.text}</div>)}
          </div>
          <div className="vx-row">
            {cur.node === "wait" ? (
              <>
                <button type="button" className="btn sm green" onClick={() => setApproved(true)}>✓ approve ₹420</button>
                <button type="button" className="btn sm ghost" onClick={() => { setApproved(false); }}>✗ decline</button>
              </>
            ) : (
              <button type="button" className="btn sm yellow" disabled={done} onClick={() => setN((x) => x + 1)}>Next step ▸</button>
            )}
            <button type="button" className="btn sm ghost" onClick={() => reset(mode)}>Restart</button>
          </div>
        </div>
      </div>
      <Narrator k={`${mode}${n}${approved}`} tone={cur.node === "stop" ? (mode === "chat" ? "bad" : "good") : "info"} label={`Step ${Math.min(n, steps.length)} of ${steps.length}`}>{cur.say}</Narrator>
    </div>
  );
}
