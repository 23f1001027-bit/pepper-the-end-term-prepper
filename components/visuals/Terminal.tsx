"use client";
import { useState } from "react";

const WHO = ["Owner (u)", "Group (g)", "Others (o)"];
const BITS = ["r", "w", "x"];
const WORDS: Record<string, string> = { r: "read", w: "write", x: "run" };

export function TerminalVisual() {
  const [bits, setBits] = useState([true, true, true, true, false, true, true, false, false]); // 754
  const str = "-" + bits.map((b, i) => (b ? BITS[i % 3] : "-")).join("");
  const octal = [0, 1, 2].map((g) => (bits[g * 3] ? 4 : 0) + (bits[g * 3 + 1] ? 2 : 0) + (bits[g * 3 + 2] ? 1 : 0)).join("");
  const flip = (i: number) => setBits((b) => b.map((v, j) => (j === i ? !v : v)));
  const canRun = bits[2];
  return (
    <div className="viz viz-term">
      <div className="viz-label mono">Interactive · permission decoder — click the switches</div>
      <div className="perm-str pixel" aria-live="polite">
        {str.split("").map((ch, i) => (
          <span key={i} className={i === 0 ? "t" : ["o", "g", "x"][Math.floor((i - 1) / 3)]}>{ch}</span>
        ))}
      </div>
      <div className="perm-grid">
        {WHO.map((w, g) => (
          <div key={w} className={`perm-col c${g}`}>
            <div className="mono perm-who">{w}</div>
            {BITS.map((b, k) => {
              const i = g * 3 + k;
              return (
                <button key={b} className={`perm-bit ${bits[i] ? "on" : ""}`} onClick={() => flip(i)} aria-pressed={bits[i]}>
                  <span className="mono">{b}</span> {WORDS[b]}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="perm-out">
        <code>chmod {octal} script.sh</code>
        <span className={`perm-verdict ${canRun ? "ok" : "no"}`}>
          {canRun ? "✓ ./script.sh will run for the owner" : "✗ ./script.sh → Permission denied (try chmod u+x)"}
        </span>
      </div>
      <div className="paths">
        <div className="mono viz-label">Where am I? Paths from <b>~/bridge-lab/notes</b></div>
        <div className="tree mono">
          <div>/ <span className="faint">← root (absolute paths start here)</span></div>
          <div className="i1">home/</div>
          <div className="i2">asha/ <span className="faint">← ~</span></div>
          <div className="i3">bridge-lab/ <span className="faint">← ..</span></div>
          <div className="i4 here">notes/ <span className="tag yellow">you are here · .</span></div>
          <div className="i4">scripts/ <span className="faint">← ../scripts</span></div>
        </div>
      </div>
    </div>
  );
}
