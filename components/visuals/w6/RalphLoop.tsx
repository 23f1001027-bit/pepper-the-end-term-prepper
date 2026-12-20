"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const TASKS = ["login form", "password reset", "profile page", "CSV export", "search box", "dark mode"];
type Mode = "session" | "loop";

export function RalphLoopVisual() {
  const [mode, setMode] = useState<Mode>("loop");
  const [tests, setTests] = useState(true);
  const [n, setN] = useState(0); // tasks finished
  const reset = () => setN(0);

  // Long session: context keeps growing; after it passes ~60% the work gets sloppy.
  const ctx = mode === "session" ? Math.min(100, 12 + n * 17) : n === 0 ? 0 : 14;
  const status = TASKS.map((_, i) => {
    if (i >= n) return "todo";
    if (mode === "session") return 12 + (i + 1) * 17 > 62 ? "bad" : "ok";
    if (i === 3 && !tests) return "bad"; // subtle bug slips through with no backpressure
    return "ok";
  });
  const log =
    n === 0 ? ["(nothing yet)"]
    : mode === "session" ? TASKS.slice(0, n).map((t, i) => `turn ${i + 1}: ${t}${status[i] === "bad" ? "  ⚠ forgot an earlier decision" : ""}`)
    : TASKS.slice(0, n).flatMap((t, i) => [
        `run ${i + 1}: fresh agent · reads PLAN.md`,
        i === 3 && tests ? `  tests ✗ → fix → tests ✓ · commit "${t}"` : `  ${status[i] === "bad" ? "no tests · bug slips in" : "tests ✓"} · commit "${t}" · exit`,
      ]);
  const done = n === TASKS.length;
  return (
    <div className="viz">
      <VizHead
        title="one long chat vs a loop"
        how={<>Press <b>Next task</b> six times. Watch the{" "}
          <Tip tip="How full the agent's working memory is. Past a point, long contexts get worse at remembering details: “context rot”.">context meter</Tip>{" "}
          and whether each task comes out right.</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">style</span>
          <Pick value={mode} set={(v) => { setMode(v); reset(); }} options={[{ id: "session", label: "one long session" }, { id: "loop", label: "loop: fresh run per task" }]} />
        </div>
        <div className="vx-box"><span className="vx-h">backpressure</span>
          <Toggle on={tests} set={(v) => { setTests(v); reset(); }}>tests must pass before a task is marked done</Toggle>
        </div>
      </div>
      <div className="vx-box">
        <span className="vx-h">context window {mode === "loop" ? "(resets every run)" : "(keeps growing)"}</span>
        <div className="vx-meter" style={{ ["--c" as string]: ctx > 62 ? "var(--red)" : "var(--green)" }}><i style={{ width: `${ctx}%` }} /><b style={{ left: "62%" }} title="quality starts slipping" /></div>
      </div>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">PLAN.md — the memory between runs</span>
          {TASKS.map((t, i) => (
            <div key={t} className={`vx-check ${status[i] === "ok" ? "ok" : status[i] === "bad" ? "no" : "skip"}`}>
              <span className="mk">{status[i] === "ok" ? "✓" : status[i] === "bad" ? "✗" : "·"}</span><span>{t}</span>
            </div>
          ))}
        </div>
        <pre className="vx-log">{log.slice(-8).map((l, i) => <span key={i} className={l.includes("⚠") || l.includes("slips") ? "warn" : ""}>{l}</span>)}</pre>
      </div>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" disabled={done} onClick={() => setN((x) => x + 1)}>▶ Next task</button>
        <button type="button" className="btn sm ghost" onClick={reset}>↺ Reset</button>
      </div>
      <Narrator k={`${mode}${tests}${n}`} tone={!done ? "info" : status.every((s) => s === "ok") ? "good" : "bad"}>
        {!done ? (mode === "session" ? "Every task piles more text into the same context. Keep going and watch what happens after the red line."
          : "Each run starts clean, reads the plan from disk, does ONE task, commits and exits. Progress lives in files, not in the chat.")
          : mode === "session" ? "By the later tasks the context is crowded and the agent forgets earlier decisions. That's context rot."
          : tests ? "All six done with a small, clean context every time, and the tests caught the bug in task 4 before it was committed."
          : "The loop kept the context small, but with no tests a subtle bug in task 4 was marked done. The loop is dumb: the checks are what keep it honest."}
      </Narrator>
    </div>
  );
}
