"use client";
import { useState } from "react";

function randomDate(): [number, number, number] {
  const y = 1990 + Math.floor(Math.random() * 50);
  const m = 1 + Math.floor(Math.random() * 12);
  const dim = new Date(y, m, 0).getDate();
  // Hypothesis-style: boundaries are over-sampled
  const d = Math.random() < 0.3 ? dim : 1 + Math.floor(Math.random() * dim);
  return [y, m, d];
}
const fmt = ([y, m, d]: number[]) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function TestingVisual() {
  const [runs, setRuns] = useState<{ d: string; ok: boolean }[]>([]);
  const [tried, setTried] = useState(0);
  const [found, setFound] = useState<string | null>(null);
  const go = () => {
    const out: { d: string; ok: boolean }[] = [];
    let fail: string | null = null;
    for (let i = 0; i < 400 && !fail; i++) {
      const dt = randomDate();
      const ok = !(dt[1] === 2 && dt[2] === 29);
      out.push({ d: fmt(dt), ok });
      if (!ok) fail = fmt(dt);
    }
    setRuns(out.slice(-36));
    setTried(out.length);
    setFound(fail);
  };
  return (
    <div className="viz viz-test">
      <div className="viz-label mono">Interactive · let the robot try random dates against the buggy parser</div>
      <code className="prop">for every date d: parse(d.isoformat()).date() == d</code>
      <div className="row"><button className="btn sm green" onClick={go}>▶ run property test</button>{runs.length > 0 && <span className="mono faint">{found ? `failed after ${tried} example${tried === 1 ? "" : "s"}` : "400 examples passed (try again!)"}</span>}</div>
      <div className="dates">
        {runs.map((r, i) => <span key={i} className={`mono date-chip ${r.ok ? "" : "fail"}`}>{r.d}</span>)}
      </div>
      {found && <div className="callout red" style={{ marginTop: 10 }}><div className="callout-title">Falsifying example</div><p className="mono" style={{ margin: 0 }}>d = {found} → parser returned {found.slice(0, 8)}28 ✗</p></div>}
    </div>
  );
}
