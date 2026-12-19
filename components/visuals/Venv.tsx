"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

type Cmd = "python" | "uv";

export function VenvVisual() {
  const [active, setActive] = useState(false);
  const [ran, setRan] = useState<Cmd | null>(null);
  const [step, setStep] = useState(0);
  const usesVenv = ran === "uv" || (ran === "python" && active);
  const run = (c: Cmd) => { setRan(c); setStep((s) => s + 1); };
  const toggle = () => { setActive((a) => !a); setRan(null); setStep((s) => s + 1); };

  return (
    <div className="viz viz-venv">
      <VizHead
        title="which Python runs your code?"
        how={<>Click <b>python3 app.py</b> first. Then flip the switch and run it again. Finally try <b>uv run</b>.</>}
      />
      <p className="viz-setup">
        <code>app.py</code> uses the{" "}
        <Tip tip="A package is ready-made code someone else wrote, that you install and use. numpy does maths with lists of numbers.">package</Tip>{" "}
        <code>numpy</code>. Your project's{" "}
        <Tip tip="A virtual environment (.venv) is a private folder holding a Python and the packages for one project — a lunchbox just for this project.">lunchbox (.venv)</Tip>{" "}
        has numpy. The computer's main Python doesn't.
      </p>

      <label className="switch big">
        <input type="checkbox" checked={active} onChange={toggle} />
        <span className="switch-ui" aria-hidden />
        <span className="mono">
          <Tip tip="This command tells the current terminal window: “look in the project's .venv first”. It only lasts until you close that window.">source .venv/bin/activate</Tip>{" "}
          {active ? "· on in this terminal" : "· off"}
        </span>
      </label>

      <div className="venv-path mono">
        <Tip tip="PATH is a list of folders. When you type a command like python3, the terminal checks these folders left → right and uses the first match.">PATH</Tip>
        <span className="faint">=</span>
        {active && <span className="pathseg hot">.venv/bin</span>}
        <span className="pathseg">/usr/local/bin</span>
        <span className="pathseg">/usr/bin</span>
        <span className="faint">→ searched left to right</span>
      </div>

      <div className="lunchboxes">
        <div className={`lunchbox ${usesVenv ? "picked" : ""}`}>
          <div className="lb-lid">.venv · this project's lunchbox</div>
          <div className="lb-items"><span>🐍 python3</span><span>🔢 numpy</span><span>📦 pandas</span></div>
        </div>
        <div className={`lunchbox sys ${ran && !usesVenv ? "picked" : ""}`}>
          <div className="lb-lid">the computer's main Python</div>
          <div className="lb-items"><span>🐍 python3</span><span className="missing">numpy ✗</span></div>
        </div>
      </div>

      <div className="row">
        <button className="btn sm ghost" onClick={() => run("python")}>▶ python3 app.py</button>
        <button className="btn sm teal" onClick={() => run("uv")}>
          ▶ uv run app.py
        </button>
        <Tip tip="uv is the tool the course uses. uv run sets up the project's environment from its package list and runs your code inside it — no activating needed.">what's uv?</Tip>
      </div>

      <pre className="venv-run">
        {ran === null ? "$ (click a button to run app.py)" : `$ ${ran === "uv" ? "uv run" : "python3"} app.py\n${usesVenv ? "[20. 30. 40.]   ← worked" : "ModuleNotFoundError: No module named 'numpy'"}`}
      </pre>

      <Narrator k={step} tone={ran === null ? "info" : usesVenv ? "good" : "bad"}>
        {ran === null
          ? active
            ? "The terminal will now look in .venv/bin first. Run python3 app.py again."
            : "Nothing run yet. The switch is off, so the terminal only knows about the computer's main Python."
          : ran === "uv"
            ? "uv picked the project's lunchbox for you — whether or not you activated anything. That's why the course uses uv run."
            : active
              ? "Because .venv/bin comes first in PATH, python3 meant the project's Python — which has numpy. It worked."
              : "python3 meant the computer's main Python, which doesn't have numpy. That's exactly what ModuleNotFoundError means. Flip the switch and try again."}
      </Narrator>
    </div>
  );
}
