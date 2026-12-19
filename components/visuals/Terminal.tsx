"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

const WHO = [
  { name: "Owner", short: "u", tip: "The account that owns the file — on your own laptop, that's you." },
  { name: "Group", short: "g", tip: "Other accounts in the file's group. On a personal laptop this rarely matters." },
  { name: "Others", short: "o", tip: "Every other account on the computer." },
];
const BITS = [
  { b: "r", word: "read", val: 4, tip: "Look inside the file." },
  { b: "w", word: "write", val: 2, tip: "Change or save the file." },
  { b: "x", word: "run", val: 1, tip: "Run the file as a program (x = execute)." },
];

function consequence(i: number, on: boolean) {
  const g = Math.floor(i / 3), k = i % 3;
  if (g > 0) return "This only changes things for other people's accounts. Your own access (owner) didn't change, so on your laptop you won't notice anything.";
  if (k === 2) return on ? "Now ./script.sh will run for you. ✓" : "Now ./script.sh fails with “Permission denied”. The fix is chmod u+x script.sh (u = owner, +x = add run).";
  if (k === 1) return on ? "You can save changes to the file again." : "You can still open the file, but saving changes to it will fail.";
  return on ? "You can open and look inside the file again." : "Now even you can't open the file to read it.";
}

export function TerminalVisual() {
  const [bits, setBits] = useState([true, true, true, true, false, true, true, false, false]); // 754
  const [last, setLast] = useState<number | null>(null);
  const str = "-" + bits.map((b, i) => (b ? BITS[i % 3].b : "-")).join("");
  const sums = [0, 1, 2].map((g) => BITS.reduce((s, x, k) => s + (bits[g * 3 + k] ? x.val : 0), 0));
  const flip = (i: number) => { setBits((b) => b.map((v, j) => (j === i ? !v : v))); setLast(i); };
  const canRun = bits[2];

  return (
    <div className="viz viz-term">
      <VizHead
        title="who can do what with a file"
        how={<>Click the switches to turn permissions on and off. Watch the letters at the top, the <code>chmod</code> number, and whether the script runs.</>}
      />

      <div className="perm-str pixel" aria-label={`Permission string ${str}`}>
        {str.split("").map((ch, i) => (
          <span key={i} className={i === 0 ? "t" : ["o", "g", "x"][Math.floor((i - 1) / 3)]}>{ch}</span>
        ))}
      </div>
      <p className="perm-legend">
        What <code>ls -l</code> shows. <Tip tip="The first character is the file type: - means a normal file, d means a folder (directory).">first character</Tip>, then three letters each for{" "}
        <span className="pc0">owner</span>, <span className="pc1">group</span> and <span className="pc2">others</span>. A <code>-</code> means “not allowed”.
      </p>

      <div className="perm-grid">
        {WHO.map((w, g) => (
          <div key={w.name} className={`perm-col c${g}`}>
            <div className="mono perm-who"><Tip tip={w.tip}>{w.name} ({w.short})</Tip></div>
            {BITS.map((b, k) => {
              const i = g * 3 + k;
              return (
                <button key={b.b} className={`perm-bit ${bits[i] ? "on" : ""}`} onClick={() => flip(i)} aria-pressed={bits[i]} title={b.tip}>
                  <span className="perm-switch" aria-hidden>{bits[i] ? "ON" : "OFF"}</span>
                  <span className="mono">{b.b}</span> {b.word}
                </button>
              );
            })}
            <div className="mono perm-sum">
              {BITS.filter((_, k) => bits[g * 3 + k]).map((x) => x.val).join(" + ") || "0"} = <b>{sums[g]}</b>
            </div>
          </div>
        ))}
      </div>

      <div className="perm-out">
        <span>
          <Tip tip={<>Each group becomes one digit: read = 4, write = 2, run = 1, added up. So 7 = everything, 5 = read + run, 4 = read only, 0 = nothing.</>}>
            <code>chmod {sums.join("")} script.sh</code>
          </Tip>
        </span>
        <span className={`perm-verdict ${canRun ? "ok" : "no"}`}>
          {canRun ? "✓ ./script.sh runs" : "✗ ./script.sh → Permission denied"}
        </span>
      </div>

      <Narrator k={last ?? -1} tone={last === 2 ? (canRun ? "good" : "bad") : "info"}>
        {last === null ? (
          <>This file is <b>754</b>: you (owner) can read, change and run it; group can read and run; others can only read. Try turning off <b>run</b> for the owner.</>
        ) : (
          <>You turned <b>{bits[last] ? "on" : "off"}</b> “{BITS[last % 3].word}” for <b>{WHO[Math.floor(last / 3)].name.toLowerCase()}</b>. {consequence(last, bits[last])}</>
        )}
      </Narrator>

      <PathExplorer />
    </div>
  );
}

const NODES = [
  { name: "/", abs: "/", rel: "../../../..", depth: 0, note: "the root — every absolute path starts here" },
  { name: "home/", abs: "/home", rel: "../../..", depth: 1, note: "where every user's folder lives" },
  { name: "asha/", abs: "/home/asha", rel: "../..", depth: 2, note: "Asha's home folder — the shortcut ~ means this" },
  { name: "bridge-lab/", abs: "/home/asha/bridge-lab", rel: "..", depth: 3, note: "the project folder — one level up from notes" },
  { name: "notes/", abs: "/home/asha/bridge-lab/notes", rel: ".", depth: 4, note: "where you are right now" },
  { name: "scripts/", abs: "/home/asha/bridge-lab/scripts", rel: "../scripts", depth: 4, note: "a sibling of notes — up one, then down into scripts" },
];

function PathExplorer() {
  const [sel, setSel] = useState(5);
  const n = NODES[sel];
  return (
    <div className="paths">
      <VizHead
        title="finding your way"
        how={<>You're in <b className="mono">notes/</b>. Click any folder to see how to get there.</>}
      />
      <div className="tree mono" role="list">
        {NODES.map((x, i) => (
          <div key={x.abs} role="listitem" className={`i${x.depth}`}>
            <button type="button" className={`tree-node ${i === sel ? "on" : ""} ${i === 4 ? "here" : ""}`} onClick={() => setSel(i)} aria-pressed={i === sel}>
              {x.name}
            </button>
            {i === 4 && <span className="tag yellow sm">you are here</span>}
          </div>
        ))}
      </div>
      <Narrator k={sel} label="How to get there">
        <div className="path-answer">
          <div><b>{n.name}</b> — {n.note}.</div>
          <div className="mono">
            <Tip tip="A relative path starts from wherever you are now. .. means “one folder up”, . means “this folder”.">relative</Tip>: <code>cd {n.rel}</code>
          </div>
          <div className="mono">
            <Tip tip="An absolute path starts from the root / and works from anywhere, no matter where you are.">absolute</Tip>: <code>cd {n.abs}</code>
          </div>
        </div>
      </Narrator>
    </div>
  );
}
