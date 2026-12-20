"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const USERS = [
  { email: "bob@shop.test", pw: "hunter2", name: "Bob" },
  { email: "admin@shop.test", pw: "S3cret!", name: "Admin" },
];
const SQL_IN = [
  { id: "normal", label: "bob@shop.test", v: "bob@shop.test" },
  { id: "quote", label: "o'brien@shop.test", v: "o'brien@shop.test" },
  { id: "attack", label: "admin@shop.test'--", v: "admin@shop.test'--" },
] as const;
const HTML_IN = [
  { id: "normal", label: "Priya", v: "Priya" },
  { id: "bold", label: "<b>Priya</b>", v: "<b>Priya</b>" },
  { id: "attack", label: "<img src=x onerror=steal()>", v: "<img src=x onerror=steal()>" },
] as const;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

export function InjectionLabVisual() {
  const [mode, setMode] = useState<"sql" | "html">("sql");
  const [safe, setSafe] = useState(false);
  const [sqlIn, setSqlIn] = useState<(typeof SQL_IN)[number]["id"]>("attack");
  const [htmlIn, setHtmlIn] = useState<(typeof HTML_IN)[number]["id"]>("attack");
  const pw = "wrong-password";

  let outcome: "ok" | "error" | "breach" | "fail";
  let view: React.ReactNode;
  if (mode === "sql") {
    const email = SQL_IN.find((x) => x.id === sqlIn)!.v;
    if (safe) {
      const hit = USERS.find((u) => u.email === email && u.pw === pw);
      outcome = hit ? "ok" : "fail";
      view = (
        <pre className="vx-code">
          {"SELECT id FROM users\n WHERE email = ? AND password = ?\n\n"}
          <span className="key">values →</span> [<span className="hl">{JSON.stringify(email)}</span>, &quot;{pw}&quot;]
        </pre>
      );
    } else {
      // naive string building: a quote ends the string; "--" comments out the rest
      const quoteBreak = email.includes("'");
      const commented = email.includes("'--");
      outcome = commented ? "breach" : quoteBreak ? "error" : "fail";
      const [before, after] = commented ? email.split("'--") : [email, ""];
      view = (
        <pre className="vx-code">
          {"SELECT id FROM users\n WHERE email = '"}
          {commented ? <><span className="hl">{before}&apos;</span><span className="err">--</span><span className="dim">{after}&apos; AND password = &apos;{pw}&apos;</span></>
            : <><span className="hl">{email}</span>&apos; AND password = &apos;{pw}&apos;</>}
        </pre>
      );
    }
  } else {
    const name = HTML_IN.find((x) => x.id === htmlIn)!.v;
    const html = `<h1>Hello ${safe ? esc(name) : name}</h1>`;
    outcome = safe ? "ok" : htmlIn === "attack" ? "breach" : htmlIn === "bold" ? "error" : "ok";
    view = (
      <div className="vx-cols">
        <pre className="vx-code">{html}</pre>
        <div className="vx-box">
          <span className="vx-h">what the browser shows</span>
          {safe || htmlIn === "normal" ? <span style={{ fontSize: "1.2rem", fontWeight: 700 }}>Hello {name}</span>
            : htmlIn === "bold" ? <span style={{ fontSize: "1.2rem" }}>Hello <b>Priya</b> <small className="faint">(markup obeyed)</small></span>
            : <span className="vx-pill bad">⚠ script ran: steal() sent the cookie away</span>}
        </div>
      </div>
    );
  }
  const msg = {
    sql: {
      breach: "The quote closed the email string early and `--` turned the password check into a comment. Logged in as admin with no password. The input became code.",
      error: "A legitimate name with an apostrophe broke the query: a database error. Real users get hurt by this bug too, not just attackers.",
      fail: "Wrong password, so login correctly fails. With parameters, the input is sent separately and can never change the query.",
      ok: "Logged in.",
    },
    html: {
      breach: "The 'name' was really HTML, so the browser ran the attacker's script with the site's permissions, in the victim's browser. That's XSS.",
      error: "The browser obeyed markup from the user. Harmless here, but it proves user input is being treated as HTML.",
      ok: "Escaping turned < and > into harmless text, so whatever the input says, it's only displayed, never run.",
      fail: "",
    },
  }[mode][outcome];
  return (
    <div className="viz">
      <VizHead
        title="when input becomes code"
        how={<>Pick an input and watch how the server builds its command. Then switch on the fix:{" "}
          <Tip tip="The query text and the values travel separately, so a value can never change the query's structure.">parameters</Tip> for SQL,{" "}
          <Tip tip="Turning characters like < > ' into harmless text codes before putting them into a page.">escaping</Tip> for HTML.</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">where the input lands</span>
          <Pick value={mode} set={setMode} options={[{ id: "sql", label: "SQL (login form)" }, { id: "html", label: "HTML (greeting page)" }]} />
        </div>
        <div className="vx-box"><span className="vx-h">the fix</span>
          <Toggle on={safe} set={setSafe}>{mode === "sql" ? "use a parameterised query" : "escape on output"}</Toggle>
        </div>
      </div>
      <div className="vx-box">
        <span className="vx-h">{mode === "sql" ? "email typed (password: wrong-password)" : "name typed"}</span>
        {mode === "sql"
          ? <Pick mono value={sqlIn} set={setSqlIn} options={SQL_IN.map((x) => ({ id: x.id, label: x.label }))} />
          : <Pick mono value={htmlIn} set={setHtmlIn} options={HTML_IN.map((x) => ({ id: x.id, label: x.label }))} />}
      </div>
      {view}
      {mode === "sql" && (
        <div className={`vx-box ${outcome === "breach" ? "bad" : outcome === "error" ? "warn" : "good"}`}>
          <span className="vx-h">result</span>
          <b>{outcome === "breach" ? "✅ logged in as Admin 😱" : outcome === "error" ? "💥 500: SQL syntax error" : "🔒 401: wrong email or password"}</b>
        </div>
      )}
      <Narrator k={`${mode}${safe}${sqlIn}${htmlIn}`} tone={outcome === "breach" ? "bad" : outcome === "error" ? "bad" : "good"}>{msg}</Narrator>
    </div>
  );
}
