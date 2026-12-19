"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const USERS = [
  { id: 1, name: "asha", city: "Chennai" },
  { id: 2, name: "ben", city: "Pune" },
  { id: 3, name: "chen", city: "Delhi" },
];
const PRESETS = ["asha", "zara", "' OR '1'='1"];

export function SqliteVisual() {
  const [input, setInput] = useState("asha");
  const [safe, setSafe] = useState(false);
  const injected = !safe && /'\s*or\s*'?1'?\s*=\s*'?1/i.test(input);
  const rows = injected ? USERS : USERS.filter((u) => u.name === input);
  const query = safe ? "SELECT * FROM users WHERE name = ?" : `SELECT * FROM users WHERE name = '${input}'`;

  return (
    <div className="viz viz-sqlite">
      <VizHead
        title="asking a table a question (safely)"
        how={<>Type a name, or click a preset. Then try the last preset — and flip the switch to the safe way.</>}
      />
      <div className="row" style={{ gap: 6 }}>
        <input className="input mono" style={{ maxWidth: 240 }} value={input} onChange={(e) => setInput(e.target.value)} aria-label="Name typed by the user" />
        {PRESETS.map((p) => <button key={p} className={`scenario mono ${input === p ? "on" : ""}`} onClick={() => setInput(p)}>{p}</button>)}
      </div>
      <label className="switch">
        <input type="checkbox" checked={safe} onChange={() => setSafe((s) => !s)} />
        <span className="switch-ui" aria-hidden />
        <span className="mono">
          {safe ? <>safe: <Tip tip="A placeholder. The database fills it in with your value as plain data — the value can never become part of the SQL instructions.">? placeholder</Tip></> : "unsafe: glue the text into the query"}
        </span>
      </label>
      <pre className="sql">{query}{safe ? `\n-- value passed separately: "${input}"` : ""}</pre>
      <table className="mini-table">
        <thead><tr><th>id</th><th>name</th><th>city</th></tr></thead>
        <tbody key={`${input}-${safe}`}>
          {rows.length ? rows.map((u) => <tr key={u.id}><td>{u.id}</td><td>{u.name}</td><td>{u.city}</td></tr>) : <tr><td colSpan={3} className="faint">no rows</td></tr>}
        </tbody>
      </table>
      <Narrator k={`${input}-${safe}`} tone={injected ? "bad" : safe ? "good" : "info"}>
        {injected
          ? <>Every user came back! The input closed the quote and added <code>OR &apos;1&apos;=&apos;1&apos;</code>, which is always true. That's <b>SQL injection</b>: typed text changed what the query does.</>
          : safe
            ? `With a placeholder, the input is only ever a value. “${input}” is looked up as a name — ${rows.length ? "found" : "no user has that exact name, so no rows"}. Nothing can sneak in.`
            : rows.length
              ? `Found ${input}. Works fine for normal names… but the typed text is glued straight into the SQL. Try the last preset.`
              : `No user called “${input}”, so no rows — the query still ran normally.`}
      </Narrator>
    </div>
  );
}
