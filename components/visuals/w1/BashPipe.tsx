"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const FILE = ["asha", "ben", "asha", "chen", "ben", "asha", "dev"];

type Stage = { cmd: string; tip: string; run: (lines: string[]) => string[]; say: (before: string[], after: string[]) => string };

const pad = (n: number) => String(n).padStart(4, " ");
const STAGES: Stage[] = [
  {
    cmd: "sort", tip: "Puts lines in alphabetical order.",
    run: (l) => [...l].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
    say: () => "sort put the lines in order, so identical names now sit next to each other.",
  },
  {
    cmd: "uniq -c", tip: "Squashes identical lines that are next to each other into one, with a count in front.",
    run: (l) => {
      const out: string[] = [];
      let prev: string | null = null, c = 0;
      for (const x of [...l, "\u0000"]) {
        if (x === prev) c++;
        else { if (prev !== null) out.push(`${pad(c)} ${prev}`); prev = x; c = 1; }
      }
      return out;
    },
    say: (b) => {
      const sorted = b.every((x, i) => i === 0 || b[i - 1] <= x);
      return sorted
        ? "uniq -c counted each run of identical lines. Because they were sorted first, each name appears once with its total."
        : "uniq -c only merges identical lines that are next to each other — these weren't sorted, so the same name shows up more than once. Try sort first.";
    },
  },
  {
    cmd: "sort -rn", tip: "Sorts by the number at the start of each line (-n), biggest first (-r).",
    run: (l) => [...l].sort((a, b) => parseFloat(b) - parseFloat(a) || (a < b ? -1 : 1)),
    say: () => "sort -rn sorted by the number in front, largest first: the most frequent name is now on top.",
  },
  {
    cmd: "head -1", tip: "Keeps only the first line (head -3 would keep three).",
    run: (l) => l.slice(0, 1),
    say: (_, a) => `head -1 kept just the first line: “${(a[0] ?? "").trim()}”.`,
  },
  {
    cmd: "grep a", tip: "Keeps only lines that contain the letter a.",
    run: (l) => l.filter((x) => x.includes("a")),
    say: (b, a) => `grep a kept ${a.length} of ${b.length} lines — the ones containing “a”.`,
  },
  {
    cmd: "wc -l", tip: "Counts the lines it receives (word count, -l for lines).",
    run: (l) => [String(l.length)],
    say: (b) => `wc -l counted the ${b.length} line${b.length === 1 ? "" : "s"} it received.`,
  },
];

export function BashPipeVisual() {
  const [pipe, setPipe] = useState<number[]>([]);
  const outputs = pipe.reduce<string[][]>((acc, si) => [...acc, STAGES[si].run(acc[acc.length - 1])], [FILE]);
  const last = pipe.length ? STAGES[pipe[pipe.length - 1]] : null;
  const cmd = ["cat visits.txt", ...pipe.map((i) => STAGES[i].cmd)].join(" | ");

  return (
    <div className="viz viz-pipe">
      <VizHead
        title="build a pipeline"
        how={<>Click commands to add them to the end of the pipe. Try <b>sort</b> → <b>uniq -c</b> → <b>sort -rn</b> → <b>head -1</b> to find the most frequent visitor.</>}
      />
      <div className="pipe-add">
        {STAGES.map((s, i) => (
          <button key={s.cmd} className="btn sm ghost mono" onClick={() => setPipe((p) => (p.length < 6 ? [...p, i] : p))} title={s.tip}>+ {s.cmd}</button>
        ))}
        <button className="linkbtn" onClick={() => setPipe((p) => p.slice(0, -1))} disabled={!pipe.length}>undo</button>
        <button className="linkbtn" onClick={() => setPipe([])}>start over</button>
      </div>
      <pre className="pipe-cmd">$ {cmd}</pre>
      <div className="pipe-flow">
        {outputs.map((lines, i) => (
          <div key={i} className={`pipe-stage ${i === outputs.length - 1 ? "last" : ""}`}>
            <div className="mono pipe-h">
              {i === 0 ? <Tip tip="cat prints a file's contents. Here: one visitor's name per line.">cat visits.txt</Tip> : <Tip tip={STAGES[pipe[i - 1]].tip}>{STAGES[pipe[i - 1]].cmd}</Tip>}
            </div>
            <pre className="pipe-out">{lines.join("\n") || " "}</pre>
            {i < outputs.length - 1 && <span className="pipe-arrow" aria-hidden>|</span>}
          </div>
        ))}
      </div>
      <Narrator k={pipe.join(",")} tone={last ? "info" : "info"}>
        {last ? last.say(outputs[outputs.length - 2], outputs[outputs.length - 1]) : <>Right now it's just <code>cat</code>: the file's 7 lines, printed as they are. Each <code>|</code> you add passes these lines to the next command.</>}
      </Narrator>
      <Quoting />
    </div>
  );
}

function Quoting() {
  const [quoted, setQuoted] = useState(false);
  return (
    <div className="quoting">
      <VizHead title="why quotes matter" how={<>The variable holds <code>my notes</code> (with a space). Flip the switch to add quotes.</>} />
      <label className="switch">
        <input type="checkbox" checked={quoted} onChange={() => setQuoted((q) => !q)} />
        <span className="switch-ui" aria-hidden />
        <span className="mono">{quoted ? 'mkdir "$name"' : "mkdir $name"}</span>
      </label>
      <div className="folders" key={String(quoted)}>
        {(quoted ? ["my notes"] : ["my", "notes"]).map((f) => <span key={f} className="folder mono">📁 {f}</span>)}
      </div>
      <Narrator k={String(quoted)} tone={quoted ? "good" : "bad"}>
        {quoted
          ? "With quotes, the whole value stays one piece: one folder called “my notes”."
          : "Without quotes, Bash splits the value at the space, so mkdir gets two names and makes two folders. Always quote variables."}
      </Narrator>
    </div>
  );
}
