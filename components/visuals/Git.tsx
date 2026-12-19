"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

type State = { work: string; staged: string | null; local: string[]; remote: string[]; v: number };
const START: State = { work: "README v1", staged: null, local: [], remote: [], v: 1 };
type Msg = { text: string; tone: "info" | "good" | "bad" };

const LANES = [
  { h: "Your folder", tip: "The working directory: the files as they are on your laptop right now, including unsaved-to-Git edits." },
  { h: "Staging", tip: "The staging area: a “ready to save” tray. git add puts a copy of your change here." },
  { h: "Saved history", tip: "Your local repository: every commit (snapshot) you've saved, on your laptop only." },
  { h: "GitHub", tip: "The remote: a copy of your history online. Only git push sends commits here." },
];

export function GitVisual() {
  const [s, setS] = useState<State>(START);
  const [log, setLog] = useState<string[]>(["$ git init"]);
  const [msg, setMsg] = useState<Msg>({ text: "You have one file, README v1, that Git hasn't saved yet. Start with git add.", tone: "info" });
  const [n, setN] = useState(0);
  const lastSaved = s.staged ?? s.local[s.local.length - 1];
  const dirty = s.work !== lastSaved;

  const act = (cmd: string, next: State | null, m: Msg) => {
    if (next) setS(next);
    setLog((l) => [...l.slice(-5), `$ ${cmd}`, ...(next ? [] : [m.text.split(".")[0]])]);
    setMsg(m);
    setN((x) => x + 1);
  };

  const edit = () => act("(you edit README in your editor)", { ...s, v: s.v + 1, work: `README v${s.v + 1}` },
    { text: `You changed the file to v${s.v + 1}. Only your folder has it — Git won't save it until you git add it.`, tone: "info" });
  const add = () => dirty
    ? act("git add README.md", { ...s, staged: s.work }, { text: `${s.work} is now in staging: “this is what I want in my next snapshot”. Next: git commit.`, tone: "good" })
    : act("git add README.md", null, { text: "Nothing new to stage. The file hasn't changed since you last added it.", tone: "info" });
  const commit = () => s.staged
    ? act(`git commit -m "update"`, { ...s, local: [...s.local, s.staged], staged: null }, { text: `Snapshot saved: ${s.staged}. It's in your history on this laptop — GitHub still doesn't have it. Next: git push.`, tone: "good" })
    : act(`git commit -m "update"`, null, { text: "Nothing to commit. Git only saves what's in staging — did you git add?", tone: "bad" });
  const push = () => s.local.length > s.remote.length
    ? act("git push", { ...s, remote: [...s.local] }, { text: "Your snapshots are now on GitHub. Anyone with access can see them.", tone: "good" })
    : act("git push", null, { text: "Everything up-to-date. There are no new commits to send — commit something first.", tone: "info" });

  return (
    <div className="viz viz-git">
      <VizHead
        title="move a change through Git's four places"
        how={<>Click the buttons left to right: <b>git add</b> → <b>git commit</b> → <b>git push</b>. Then edit the file and try again — or try them out of order.</>}
      />
      <div className="git-lanes">
        {LANES.map((l, i) => (
          <div key={l.h} className="git-lane-wrap">
            {i > 0 && <div className="lane-arrow mono">{["add", "commit", "push"][i - 1]} →</div>}
            <div className="lane">
              <div className="lane-h mono"><Tip tip={l.tip}>{l.h}</Tip></div>
              {i === 0 && <div className={`chip ${dirty ? "dirty" : ""}`}>{s.work}{dirty ? " ✎" : ""}</div>}
              {i === 1 && (s.staged ? <div className="chip staged">{s.staged}</div> : <div className="empty mono">empty</div>)}
              {i === 2 && (s.local.length ? s.local.slice(-3).map((c, k) => <div key={k} className="chip commit">● {c}</div>) : <div className="empty mono">no snapshots</div>)}
              {i === 3 && (s.remote.length ? s.remote.slice(-3).map((c, k) => <div key={k} className="chip pushed">● {c}</div>) : <div className="empty mono">nothing yet</div>)}
            </div>
          </div>
        ))}
      </div>
      <div className="git-btns">
        <button className="btn sm ghost" onClick={edit}>✎ edit the file</button>
        <button className="btn sm yellow" onClick={add}>git add</button>
        <button className="btn sm pink" onClick={commit}>git commit</button>
        <button className="btn sm blue" onClick={push}>git push</button>
        <button className="linkbtn" onClick={() => { setS(START); setLog(["$ git init"]); setMsg({ text: "Back to the start.", tone: "info" }); setN((x) => x + 1); }}>start over</button>
      </div>
      <Narrator k={n} tone={msg.tone}>{msg.text}</Narrator>
      <pre className="git-log" aria-label="Terminal">{log.join("\n")}</pre>
      <p className="mono faint" style={{ fontSize: ".72rem", margin: 0 }}>Puzzle: add v1, then edit to v2, then commit. Which version got saved?</p>
    </div>
  );
}
