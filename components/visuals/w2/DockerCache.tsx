"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Change = "none" | "src" | "req" | "readme";
type Step = { line: string; inputs: Change[]; secs: number; tip: string };

const GOOD: Step[] = [
  { line: "FROM python:3.12-slim", inputs: [], secs: 0, tip: "The base image: a small Linux with Python. Downloaded once, then cached." },
  { line: "WORKDIR /app", inputs: [], secs: 0.1, tip: "Sets the folder that later steps run in." },
  { line: "COPY requirements.txt .", inputs: ["req"], secs: 0.2, tip: "Copies just the package list, so the next step only depends on it." },
  { line: "RUN pip install -r requirements.txt", inputs: [], secs: 45, tip: "The slow step: downloads and installs every package." },
  { line: "COPY . .", inputs: ["src", "readme"], secs: 0.3, tip: "Copies the rest of the project, including your code." },
  { line: 'CMD ["uvicorn", "main:app", "--host", "0.0.0.0"]', inputs: [], secs: 0, tip: "Says how to start the app. Doesn't run during the build." },
];
const BAD: Step[] = [GOOD[0], GOOD[1], { ...GOOD[4], inputs: ["src", "readme", "req"], tip: "Copies everything, including requirements.txt, before installing." }, GOOD[3], GOOD[5]];

const CHANGES: { id: Change; label: string }[] = [
  { id: "none", label: "change nothing" },
  { id: "src", label: "edit main.py" },
  { id: "req", label: "add a package" },
  { id: "readme", label: "edit README.md" },
];

export function DockerCacheVisual() {
  const [good, setGood] = useState(true);
  const [ignore, setIgnore] = useState(true);
  const [change, setChange] = useState<Change>("src");
  const steps = good ? GOOD : BAD;
  const touches = (s: Step) => change !== "none" && s.inputs.includes(change) && !(change === "readme" && ignore);
  const first = steps.findIndex(touches);
  const rebuilt = (i: number) => first >= 0 && i >= first;
  const secs = steps.reduce((t, s, i) => t + (rebuilt(i) ? s.secs : 0), 0);
  const pipRebuilt = steps.some((s, i) => s.line.startsWith("RUN pip") && rebuilt(i));

  let say: string;
  if (first < 0) say = change === "readme" && ignore
    ? ".dockerignore lists README.md, so Docker never even sees the change. Every layer comes from cache."
    : "No input changed, so every layer comes straight from the cache. The build takes about a second.";
  else if (pipRebuilt) say = good
    ? "requirements.txt changed, so the install has to run again. That's expected: new packages really need installing."
    : `The code copy comes before the install, so changing ${change === "src" ? "main.py" : change === "readme" ? "README.md" : "requirements.txt"} invalidates that layer and every layer after it, including the 45-second install. Swap the order to fix it.`;
  else say = "Only the late “COPY . .” layer changed. The slow install above it is reused from cache, so the rebuild takes about a second.";

  return (
    <div className="viz">
      <VizHead
        title="which build steps run again?"
        how={<>Pick a change, then flip the Dockerfile's order. Each line is a{" "}
          <Tip tip="The saved result of one step. If nothing it depends on changed, Docker reuses it instead of running the step again.">layer</Tip>; once one changes, everything below it rebuilds.</>}
      />
      <div className="vx-row">
        <div className="scenarios">{CHANGES.map((c) => <button key={c.id} className={`scenario ${change === c.id ? "on" : ""}`} onClick={() => setChange(c.id)} aria-pressed={change === c.id}>{c.label}</button>)}</div>
      </div>
      <div className="vx-row">
        <label className="switch"><input type="checkbox" checked={good} onChange={(e) => setGood(e.target.checked)} /><span className="switch-ui" aria-hidden /><span>install packages <strong>before</strong> copying code</span></label>
        <label className="switch"><input type="checkbox" checked={ignore} onChange={(e) => setIgnore(e.target.checked)} /><span className="switch-ui" aria-hidden /><span><Tip tip="A file listing paths Docker should leave out of the build, like README.md, .git, .venv and .env.">.dockerignore</Tip> lists README.md</span></label>
      </div>
      <div className="vx-table-wrap">
        <table className="vx-table">
          <tbody>
            {steps.map((s, i) => (
              <tr key={s.line}>
                <td className="mono" style={{ width: "100%" }}><Tip tip={s.tip}>{s.line}</Tip></td>
                <td>{rebuilt(i) ? <span className="vx-pill warn">⟳ rebuild{s.secs >= 1 ? ` ${s.secs}s` : ""}</span> : <span className="vx-pill good">✓ cached</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={`vx-box ${pipRebuilt && change !== "req" ? "bad" : "good"}`}>
        <span className="vx-h">rebuild time</span>
        <span className="vx-big">{secs < 1 ? "≈1s" : `≈${Math.round(secs)}s`}</span>
      </div>
      <Narrator k={`${good}${ignore}${change}`} tone={pipRebuilt && change !== "req" ? "bad" : "good"}>{say}</Narrator>
    </div>
  );
}
