"use client";
import { useState } from "react";

export function VenvVisual() {
  const [active, setActive] = useState(false);
  return (
    <div className="viz viz-venv">
      <div className="viz-label mono">Interactive · what does <code>python3</code> mean right now?</div>
      <label className="switch big">
        <input type="checkbox" checked={active} onChange={() => setActive((a) => !a)} />
        <span className="switch-ui" aria-hidden />
        <span className="mono">source .venv/bin/activate {active ? "(active in this terminal)" : "(not active)"}</span>
      </label>
      <div className="venv-path mono">
        <span className="faint">PATH =</span>
        {active && <span className="pathseg hot">./.venv/bin</span>}
        <span className="pathseg">/usr/local/bin</span>
        <span className="pathseg">/usr/bin</span>
      </div>
      <div className="lunchboxes">
        <div className={`lunchbox ${active ? "picked" : ""}`}>
          <div className="lb-lid">.venv (project)</div>
          <div className="lb-items"><span>🐍 python3</span><span>🔢 numpy</span><span>📦 pandas</span></div>
        </div>
        <div className={`lunchbox sys ${!active ? "picked" : ""}`}>
          <div className="lb-lid">system Python</div>
          <div className="lb-items"><span>🐍 python3</span><span className="missing">numpy ✗</span></div>
        </div>
      </div>
      <pre className="venv-run">{`$ python3 app.py\n${active ? "20.0" : "ModuleNotFoundError: No module named 'numpy'"}`}</pre>
      <p className="mono faint" style={{ fontSize: ".72rem", margin: 0 }}>
        The shell walks PATH left→right and uses the first <code>python3</code> it finds. <code>uv run</code> skips all this by choosing the right environment for you.
      </p>
    </div>
  );
}
