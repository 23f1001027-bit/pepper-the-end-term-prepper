"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Choice = "commit" | "ignore";
const FILES: { f: string; icon: string; right: Choice; why: string }[] = [
  { f: "main.py", icon: "🐍", right: "commit", why: "Your code — of course it goes in Git." },
  { f: "pyproject.toml", icon: "📄", right: "commit", why: "The shopping list: which packages the project needs. Others need it to set up." },
  { f: "uv.lock", icon: "🔒", right: "commit", why: "The receipt: the exact package versions. Committing it means everyone gets the identical set." },
  { f: ".venv/", icon: "📦", right: "ignore", why: "The lunchbox itself — big, tied to your computer, and rebuildable from the two files above." },
  { f: ".env", icon: "🔑", right: "ignore", why: "Holds secrets like API keys. Never commit it — that's how keys leak." },
  { f: "__pycache__/", icon: "🗑️", right: "ignore", why: "Python's scratch files. Regenerated automatically; just clutter in Git." },
];

export function UvFilesVisual() {
  const [picks, setPicks] = useState<Record<string, Choice>>({});
  const [last, setLast] = useState<string | null>(null);
  const done = Object.keys(picks).length;
  const right = FILES.filter((x) => picks[x.f] === x.right).length;
  const choose = (f: string, c: Choice) => { setPicks((p) => ({ ...p, [f]: c })); setLast(f); };
  const lf = FILES.find((x) => x.f === last);
  const ok = lf && picks[lf.f] === lf.right;

  return (
    <div className="viz viz-uvfiles">
      <VizHead
        title="what goes into Git?"
        how={<>For each file in a uv project, click <b>commit</b> or <b>ignore</b>. You'll get told why after each one.</>}
      />
      <div className="uvf-grid">
        {FILES.map((x) => {
          const p = picks[x.f];
          const state = p ? (p === x.right ? "ok" : "bad") : "";
          return (
            <div key={x.f} className={`uvf ${state}`}>
              <span className="mono uvf-name">{x.icon} {x.f}</span>
              <span className="uvf-btns">
                <button className={`btn sm ${p === "commit" ? "green" : "ghost"}`} onClick={() => choose(x.f, "commit")}>commit</button>
                <button className={`btn sm ${p === "ignore" ? "pink" : "ghost"}`} onClick={() => choose(x.f, "ignore")}>ignore</button>
              </span>
            </div>
          );
        })}
      </div>
      <p className="viz-setup">
        Files you <b>ignore</b> get listed in{" "}
        <Tip tip="A plain text file in your repo listing names Git should never track, one per line: .venv/, .env, __pycache__/">.gitignore</Tip>.
        Anyone who clones the repo runs{" "}
        <Tip tip="uv sync builds .venv from pyproject.toml + uv.lock. uv run does this automatically before running your code.">uv sync</Tip>{" "}
        to rebuild the rest.
      </p>
      <Narrator k={`${last}-${last ? picks[last] : ""}`} tone={!lf ? "info" : ok ? "good" : "bad"} label={done === FILES.length ? `You got ${right} of ${FILES.length}` : "What just happened"}>
        {!lf ? "Six files, two piles. Start anywhere." : <>{ok ? "✓ Right" : "✗ Not quite"} — <b className="mono">{lf.f}</b> should be <b>{lf.right === "commit" ? "committed" : "ignored"}</b>. {lf.why}</>}
      </Narrator>
    </div>
  );
}
