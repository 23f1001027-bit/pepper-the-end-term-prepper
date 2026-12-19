"use client";
import { useState } from "react";

const TABS = ["Elements", "Console", "Network"] as const;

export function DevtoolsVisual() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Elements");
  return (
    <div className="viz viz-dev">
      <div className="browser">
        <div className="browser-bar"><i /><i /><i /><span className="mono url">exam.sanand.workers.dev/tds-2026-09-ga0</span></div>
        <div className="browser-page">
          <div className="fake-q">Q23. What is the value in the hidden input?</div>
          <div className="fake-input">[ type your answer ]</div>
        </div>
        <div className="dt">
          <div className="dt-tabs">
            {TABS.map((t) => (
              <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)} aria-pressed={t === tab}>{t}</button>
            ))}
          </div>
          <pre className="dt-body">
            {tab === "Elements" && (
              <>
                {"<div class=\"question\">\n  <p>Just above this paragraph…</p>\n  "}
                <mark>{"<input type=\"hidden\" value=\"k7x2q9\">"}</mark>
                {"\n  <!-- comments live here too -->\n</div>"}
              </>
            )}
            {tab === "Console" && (
              <>
                {"> document.querySelector('input[type=hidden]').value\n"}
                <mark>{"< 'k7x2q9'"}</mark>
                {"\n> $$('li.featured.sale').length\n< 3"}
              </>
            )}
            {tab === "Network" && (
              <>
                {"Name            Method  Status  Type\n"}
                {"ga0             GET     200     document\n"}
                <mark>{"check-status    GET     200     fetch   ← right-click → Copy as cURL"}</mark>
                {"\nexam.js         GET     200     script"}
              </>
            )}
          </pre>
        </div>
      </div>
      <p className="mono faint" style={{ fontSize: ".72rem", margin: "8px 0 0" }}>Values here are made up — the point is where to look.</p>
    </div>
  );
}
