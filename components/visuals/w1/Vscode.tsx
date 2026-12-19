"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Area = "explorer" | "editor" | "terminal" | "status" | "palette";
const AREAS: Record<Area, string> = {
  explorer: "The Explorer: every file in the project folder you opened. Click one to edit it. This is why you open a folder, not a single file.",
  editor: "The editor: where you write code. Red squiggly lines mean VS Code spotted a problem — hover over them to see what.",
  terminal: "The built-in terminal (Ctrl + backtick). It opens in your project folder, so commands like uv run app.py just work.",
  status: "The status bar: a quiet but important strip. It shows which Python VS Code is using and which Git branch you're on.",
  palette: "The Command Palette (Ctrl+Shift+P): a search box for every action VS Code has. Type a few words and pick.",
};

const COMMANDS = [
  { c: "Python: Select Interpreter", d: "Choose which Python VS Code uses for this project." },
  { c: "Format Document", d: "Tidy up the spacing and layout of the current file." },
  { c: "View: Toggle Terminal", d: "Show or hide the terminal panel." },
  { c: "Git: Commit", d: "Save the staged changes as a commit." },
  { c: "Preferences: Open Settings", d: "Change how VS Code behaves." },
];

export function VscodeVisual() {
  const [area, setArea] = useState<Area | null>(null);
  const [q, setQ] = useState("");
  const [venv, setVenv] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const shown = COMMANDS.filter((x) => x.c.toLowerCase().includes(q.toLowerCase()));

  const pick = (c: string) => {
    setPicked(c);
    if (c === "Python: Select Interpreter") setVenv(true);
    if (c === "View: Toggle Terminal") setArea("terminal");
    setN((x) => x + 1);
  };
  const look = (a: Area) => { setArea(a); setPicked(null); setN((x) => x + 1); };

  let msg: React.ReactNode;
  let tone: "info" | "good" | "bad" = "info";
  if (picked === "Python: Select Interpreter") {
    msg = "You pointed VS Code at the project's .venv Python — the one that has fastapi installed. The red squiggle is gone, and the status bar now says .venv.";
    tone = "good";
  } else if (picked) {
    msg = `“${picked}”: ${COMMANDS.find((x) => x.c === picked)?.d}`;
  } else if (area) {
    msg = AREAS[area];
  } else {
    msg = "Notice the red squiggle under fastapi? The code is fine — VS Code is just looking at the wrong Python. Find the fix using the Command Palette.";
    tone = "bad";
  }

  return (
    <div className="viz viz-vscode">
      <VizHead
        title="a tour of VS Code"
        how={<>Click any part of the window to learn what it is. Then type <b>interpreter</b> into the Command Palette and pick the result.</>}
      />
      <div className="vsc">
        <div className={`vsc-palette ${area === "palette" ? "hl" : ""}`} onClick={() => look("palette")}>
          <input
            className="mono"
            value={q}
            onChange={(e) => { setQ(e.target.value); setArea("palette"); }}
            placeholder="> type a command… (Ctrl+Shift+P)"
            aria-label="Command Palette"
          />
          {(q || area === "palette") && (
            <ul className="vsc-cmds">
              {shown.map((x) => (
                <li key={x.c}><button onClick={(e) => { e.stopPropagation(); pick(x.c); }}>{x.c}</button></li>
              ))}
              {!shown.length && <li className="faint mono">no matching commands</li>}
            </ul>
          )}
        </div>
        <div className="vsc-body">
          <button className={`vsc-explorer ${area === "explorer" ? "hl" : ""}`} onClick={() => look("explorer")}>
            <span className="vsc-h">EXPLORER</span>
            <span>▾ my-api</span>
            <span className="i">📁 .venv</span>
            <span className="i on">🐍 main.py</span>
            <span className="i">📄 pyproject.toml</span>
            <span className="i">🔒 uv.lock</span>
          </button>
          <div className="vsc-right">
            <button className={`vsc-editor mono ${area === "editor" ? "hl" : ""}`} onClick={() => look("editor")}>
              <span className="ln">1</span> <span>from <span className={venv ? "" : "vsc-err"}>fastapi</span> import FastAPI</span>
              <span className="ln">2</span> <span />
              <span className="ln">3</span> <span>app = FastAPI()</span>
            </button>
            <button className={`vsc-term mono ${area === "terminal" ? "hl" : ""}`} onClick={() => look("terminal")}>
              <span className="vsc-h">TERMINAL</span>
              <span>~/my-api $ uv run main.py</span>
            </button>
          </div>
        </div>
        <button className={`vsc-status mono ${area === "status" ? "hl" : ""}`} onClick={() => look("status")}>
          <span>⎇ main</span>
          <span className={venv ? "ok" : "warn"}>🐍 Python 3.12 {venv ? "(.venv)" : "(global)"}</span>
        </button>
      </div>
      <p className="viz-setup faint">
        Real shortcuts: <Tip tip="Opens the Command Palette. On a Mac it's Cmd+Shift+P.">Ctrl+Shift+P</Tip> ·{" "}
        <Tip tip="Quick Open: type part of a file name to jump to it.">Ctrl+P</Tip> ·{" "}
        <Tip tip="Ctrl and the backtick key (left of 1) shows or hides the terminal.">Ctrl+`</Tip>
      </p>
      <Narrator k={n} tone={tone}>{msg}</Narrator>
    </div>
  );
}
