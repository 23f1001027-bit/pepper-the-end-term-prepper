"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

function randomDate(): [number, number, number] {
  const y = 1990 + Math.floor(Math.random() * 50);
  const m = 1 + Math.floor(Math.random() * 12);
  const dim = new Date(y, m, 0).getDate();
  // Like real property-testing tools, lean towards edge cases (the last day of a month).
  const d = Math.random() < 0.3 ? dim : 1 + Math.floor(Math.random() * dim);
  return [y, m, d];
}
const fmt = ([y, m, d]: number[]) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const HAND = ["2024-01-15", "2023-06-01", "1999-12-31"];

export function TestingVisual() {
  const [mode, setMode] = useState<"none" | "hand" | "robot">("none");
  const [runs, setRuns] = useState<{ d: string; ok: boolean }[]>([]);
  const [tried, setTried] = useState(0);
  const [found, setFound] = useState<string | null>(null);
  const [n, setN] = useState(0);

  const hand = () => {
    setRuns(HAND.map((d) => ({ d, ok: true })));
    setTried(3); setFound(null); setMode("hand"); setN((x) => x + 1);
  };
  const robot = () => {
    const out: { d: string; ok: boolean }[] = [];
    let fail: string | null = null;
    for (let i = 0; i < 400 && !fail; i++) {
      const dt = randomDate();
      const ok = !(dt[1] === 2 && dt[2] === 29);
      out.push({ d: fmt(dt), ok });
      if (!ok) fail = fmt(dt);
    }
    setRuns(out.slice(-30)); setTried(out.length); setFound(fail); setMode("robot"); setN((x) => x + 1);
  };

  return (
    <div className="viz viz-test">
      <VizHead
        title="hand-picked tests vs a robot"
        how={<>There's a hidden bug in a date reader. Click <b>my 3 tests</b> first, then <b>let the robot try</b>. Who finds the bug?</>}
      />
      <p className="viz-setup">
        The rule being checked (a{" "}
        <Tip tip="A property is a rule that should be true for every input — here: reading a date back should give the same date.">property</Tip>):{" "}
        <code className="prop">read(write(date)) == date</code>
      </p>
      <div className="row">
        <button className="btn sm ghost" onClick={hand}>✍️ my 3 tests</button>
        <button className="btn sm green" onClick={robot}>🤖 let the robot try</button>
        {mode !== "none" && <span className="mono faint">{tried} date{tried === 1 ? "" : "s"} checked</span>}
      </div>
      <div className="dates">
        {runs.map((r, i) => <span key={i} className={`mono date-chip ${r.ok ? "" : "fail"}`}>{r.d}{r.ok ? "" : " ✗"}</span>)}
      </div>
      <Narrator k={n} tone={found ? "bad" : mode === "hand" ? "info" : mode === "robot" ? "info" : "info"}>
        {mode === "none" && "Nothing run yet."}
        {mode === "hand" && "All 3 passed — looks fine! But you only checked three ordinary dates. A bug hiding in an unusual date would never show up."}
        {mode === "robot" && found && (
          <>The robot found it after {tried} tries: <b className="mono">{found}</b> — 29 February, a leap day. The reader breaks on it. This is an <Tip tip="An edge case is an unusual input at the edges: empty lists, 0, the last day of a month, 29 February.">edge case</Tip> most people wouldn't think to test.</>
        )}
        {mode === "robot" && !found && "400 random dates passed — no leap day came up this time. Random testing isn't guaranteed. Click again!"}
      </Narrator>
    </div>
  );
}
