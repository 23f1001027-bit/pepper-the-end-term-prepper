"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const SPECIAL: Record<string, string> = { "%": "\\%", "_": "\\_", "&": "\\&", "#": "\\#", "$": "\\$" };
const EXAMPLES = ["Scored 95% in the test", "my_file.py & notes", "Item #3 costs $5"];

/** Roughly what LaTeX does with unescaped special characters. */
function naive(s: string): { out: string; sub?: boolean; problem: string | null } {
  const pct = s.indexOf("%");
  const cut = pct >= 0 ? s.slice(0, pct) : s;
  if (/[&#]/.test(cut)) return { out: "⚠ compile error", problem: `“${cut.match(/[&#]/)![0]}” has a special job in LaTeX (${cut.includes("&") ? "& lines up table columns" : "# is for macro arguments"}), so the document won't compile.` };
  if (cut.includes("$")) return { out: "⚠ compile error / text turns into maths", problem: "“$” switches into maths mode, so the rest of the line gets typeset as a formula (or the compile fails)." };
  if (cut.includes("_")) return { out: cut, sub: true, problem: "“_” means subscript, so the next letter drops down (and outside maths mode it's actually an error)." };
  if (pct >= 0) return { out: cut || "(nothing)", problem: "“%” starts a comment, so everything after it vanished." };
  return { out: s, problem: null };
}

export function LatexVisual() {
  const [text, setText] = useState(EXAMPLES[0]);
  const [escaped, setEscaped] = useState(false);
  const src = escaped ? text.replace(/[%_&#$]/g, (c) => SPECIAL[c]) : text;
  const result = escaped ? { out: text, problem: null } : naive(text);
  const hasSpecial = /[%_&#$]/.test(text);

  return (
    <div className="viz viz-latex">
      <VizHead
        title="special characters"
        how={<>Pick an example (or type your own). See what LaTeX prints. Then switch on escaping.</>}
      />
      <div className="row" style={{ gap: 6 }}>
        {EXAMPLES.map((e) => <button key={e} className={`scenario ${text === e ? "on" : ""}`} onClick={() => setText(e)}>{e}</button>)}
      </div>
      <input className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={60} aria-label="Text to typeset" />
      <label className="switch">
        <input type="checkbox" checked={escaped} onChange={() => setEscaped((v) => !v)} />
        <span className="switch-ui" aria-hidden />
        <span className="mono"><Tip tip="Escaping means putting a backslash in front of a special character so LaTeX prints it as a normal symbol.">escape</Tip> special characters</span>
      </label>
      <div className="latex-io">
        <div><div className="viz-label mono">you write (.tex)</div><pre className="sql">{src}</pre></div>
        <div>
          <div className="viz-label mono">PDF shows</div>
          <div className={`latex-out ${result.problem ? "bad" : "ok"}`}>
            {"sub" in result && result.sub
              ? result.out.split(/(_.)/).map((part, k) => (part.startsWith("_") ? <sub key={k}>{part.slice(1)}</sub> : <span key={k}>{part}</span>))
              : result.out}
          </div>
        </div>
      </div>
      <Narrator k={`${text}-${escaped}`} tone={result.problem ? "bad" : "good"}>
        {result.problem ?? (hasSpecial ? "With a backslash in front, each special character prints as a normal symbol." : "No special characters here, so it prints exactly as written.")}
      </Narrator>
    </div>
  );
}
