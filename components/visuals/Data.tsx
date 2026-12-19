"use client";
import { useEffect, useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

const CP1252: Record<string, number> = { "’": 0x92, "€": 0x80, "é": 0xe9, A: 0x41, "₹": -1 };
const CHARS = ["A", "é", "’", "€", "₹"];
const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");
const utf8 = (ch: string) => Array.from(new TextEncoder().encode(ch));

/** What you'd see if UTF-8 bytes were read with the Windows (CP-1252) codebook. */
function garble(ch: string) {
  try { return new TextDecoder("windows-1252").decode(new TextEncoder().encode(ch)); } catch { return "?"; }
}

export function DataVisual() {
  return (
    <div className="viz viz-data">
      <Encoding />
      <Fingerprint />
      <GroupBy />
    </div>
  );
}

function Encoding() {
  const [ch, setCh] = useState("’");
  const cp = CP1252[ch];
  const u = utf8(ch);
  const g = garble(ch);
  return (
    <div className="data-part">
      <VizHead title="letters are stored as numbers" how={<>Click a character. See how many <Tip tip="A byte is one small number from 0 to 255. Shown here in hex (base 16), so FF = 255.">bytes</Tip> it takes in two different codebooks.</>} />
      <div className="charpick">
        {CHARS.map((c) => (
          <button key={c} className={c === ch ? "on" : ""} onClick={() => setCh(c)} aria-pressed={c === ch}>{c}</button>
        ))}
      </div>
      <div className="bytes">
        <div className="bytes-row">
          <span className="mono bytes-enc"><Tip tip="UTF-8: the codebook almost every modern file uses. Plain English letters take 1 byte; other characters take 2–4.">UTF-8</Tip></span>
          <span className="bytes-cells">{u.map((b, i) => <i key={i} className="mono">{hex(b)}</i>)}</span>
          <span className="mono faint">{u.length} byte{u.length > 1 ? "s" : ""}</span>
        </div>
        <div className="bytes-row">
          <span className="mono bytes-enc"><Tip tip="CP-1252: an old Windows codebook. Every character is exactly 1 byte, so it only has room for about 250 characters.">CP-1252</Tip></span>
          <span className="bytes-cells">{cp >= 0 ? <i className="mono">{hex(cp)}</i> : <i className="mono na">✗</i>}</span>
          <span className="mono faint">{cp >= 0 ? "1 byte" : "not in this codebook!"}</span>
        </div>
      </div>
      <Narrator k={ch} tone={u.length > 1 ? "bad" : "good"} label="If you open it with the wrong codebook">
        {u.length === 1
          ? <>“{ch}” is 1 byte in both, so the mix-up is invisible. That's why plain English text rarely shows the problem.</>
          : <>Saved as UTF-8 ({u.length} bytes) but read as CP-1252 (1 byte each), “{ch}” shows up as <b className="mono garble">{g}</b>. That gibberish is the tell-tale sign of a wrong encoding.</>}
      </Narrator>
    </div>
  );
}

function Fingerprint() {
  const [text, setText] = useState("hello world");
  const [h, setH] = useState("");
  useEffect(() => {
    let live = true;
    crypto.subtle?.digest("SHA-256", new TextEncoder().encode(text)).then((d) => {
      if (live) setH(Array.from(new Uint8Array(d)).map(hex).join("").toLowerCase());
    }).catch(() => setH("(not available in this browser)"));
    return () => { live = false; };
  }, [text]);
  return (
    <div className="data-part">
      <VizHead title="a file's fingerprint" how={<>Change even one letter in the box — add a space, swap a capital — and watch the whole fingerprint change.</>} />
      <input className="input mono" value={text} onChange={(e) => setText(e.target.value)} aria-label="Text to fingerprint" maxLength={80} />
      <div className="hash mono" aria-live="polite">
        <Tip tip="SHA-256 is a hash: it turns any data into a 64-character fingerprint. Same data → same fingerprint, every time. Any change → a totally different one.">sha256</Tip>: <span className="hash-val">{h}</span>
      </div>
    </div>
  );
}

const ROWS = [
  { name: "Asha", dept: "Sales", pay: 50 },
  { name: "Ben", dept: "Sales", pay: 70 },
  { name: "Chen", dept: "Sales", pay: 90 },
  { name: "Dev", dept: "HR", pay: 60 },
  { name: "Eli", dept: "HR", pay: 64 },
];

function GroupBy() {
  const [grouped, setGrouped] = useState(false);
  const avg = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1).replace(/\.0$/, "");
  const piles = grouped ? ["Sales", "HR"].map((d) => ({ d, rows: ROWS.filter((r) => r.dept === d) })) : [{ d: "everyone", rows: ROWS }];
  return (
    <div className="data-part">
      <VizHead title="asking a table a question" how={<>Flip the switch to add <code>GROUP BY</code> and see one big pile become one pile per department.</>} />
      <label className="switch">
        <input type="checkbox" checked={grouped} onChange={() => setGrouped((g) => !g)} />
        <span className="switch-ui" aria-hidden />
        <span className="mono">GROUP BY dept</span>
      </label>
      <pre className="sql">{`SELECT ${grouped ? "dept, " : ""}AVG(pay) FROM staff${grouped ? "\nGROUP BY dept" : ""};`}</pre>
      <div className="socks" key={String(grouped)}>
        {piles.map((p) => (
          <div key={p.d} className={`pile ${p.d === "HR" ? "hr" : p.d === "everyone" ? "all" : ""}`}>
            <b className="mono">{p.d}</b>
            {p.rows.map((r) => <span key={r.name}>{r.name} · {r.pay}k</span>)}
            <em className="mono">AVG {avg(p.rows.map((r) => r.pay))}k</em>
          </div>
        ))}
      </div>
      <Narrator k={String(grouped)}>
        {grouped
          ? "GROUP BY sorted the rows into one pile per department, then averaged each pile separately: Sales 70k, HR 62k."
          : "Without GROUP BY, all five rows are one pile, so you get a single average for everyone."}
      </Narrator>
    </div>
  );
}
