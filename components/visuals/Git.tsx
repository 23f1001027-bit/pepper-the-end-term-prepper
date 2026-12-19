"use client";
import { useState } from "react";

type State = { work: string; staged: string | null; local: string[]; remote: string[]; v: number };
const START: State = { work: "README v1", staged: null, local: [], remote: [], v: 1 };

export function GitVisual() {
  const [s, setS] = useState<State>(START);
  const [log, setLog] = useState<string[]>(["$ git init"]);
  const run = (cmd: string, fn: (s: State) => State | string) => {
    const r = fn(s);
    if (typeof r === "string") setLog((l) => [...l.slice(-4), `$ ${cmd}`, r]);
    else { setS(r); setLog((l) => [...l.slice(-5), `$ ${cmd}`]); }
  };
  const dirty = s.work !== (s.staged ?? s.local[s.local.length - 1]);
  return (
    <div className="viz viz-git">
      <div className="viz-label mono">Interactive · move a change through Git's four places</div>
      <div className="git-lanes">
        <div className="lane"><div className="lane-h mono">Working dir</div><div className={`chip ${dirty ? "dirty" : ""}`}>{s.work}</div></div>
        <div className="lane-arrow mono">add →</div>
        <div className="lane"><div className="lane-h mono">Staging</div>{s.staged ? <div className="chip staged">{s.staged}</div> : <div className="empty mono">empty</div>}</div>
        <div className="lane-arrow mono">commit →</div>
        <div className="lane"><div className="lane-h mono">Local repo</div>{s.local.length ? s.local.slice(-3).map((c, i) => <div key={i} className="chip commit">● {c}</div>) : <div className="empty mono">no commits</div>}</div>
        <div className="lane-arrow mono">push →</div>
        <div className="lane"><div className="lane-h mono">GitHub</div>{s.remote.length ? s.remote.slice(-3).map((c, i) => <div key={i} className="chip pushed">● {c}</div>) : <div className="empty mono">nothing yet</div>}</div>
      </div>
      <div className="git-btns">
        <button className="btn sm ghost" onClick={() => run("edit README", (x) => ({ ...x, v: x.v + 1, work: `README v${x.v + 1}` }))}>✎ edit file</button>
        <button className="btn sm yellow" onClick={() => run("git add README.md", (x) => (dirty ? { ...x, staged: x.work } : "nothing new to stage"))}>git add</button>
        <button className="btn sm pink" onClick={() => run("git commit -m …", (x) => (x.staged ? { ...x, local: [...x.local, x.staged], staged: null } : "nothing to commit (did you git add?)"))}>git commit</button>
        <button className="btn sm blue" onClick={() => run("git push", (x) => (x.local.length > x.remote.length ? { ...x, remote: [...x.local] } : "Everything up-to-date"))}>git push</button>
        <button className="linkbtn" onClick={() => { setS(START); setLog(["$ git init"]); }}>reset</button>
      </div>
      <pre className="git-log">{log.join("\n")}</pre>
      <p className="mono faint" style={{ fontSize: ".72rem", margin: 0 }}>Try: add → edit → commit. Which version got committed?</p>
    </div>
  );
}
