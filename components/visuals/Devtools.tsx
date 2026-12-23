"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

const TABS = [
  {
    t: "Elements",
    tip: "The page's building blocks (HTML), including things hidden on screen.",
    story: "Elements shows the HTML the page is built from. The highlighted line is an input that's hidden on screen — but its value is right there in the code.",
  },
  {
    t: "Console",
    tip: "A box where you can type JavaScript to ask the page questions.",
    story: "In the Console you type a question in JavaScript (after the >) and the page answers (after the <). This one asks for the hidden input's value, then counted items on sale.",
  },
  {
    t: "Network",
    tip: "A list of every request the page made — files, data, everything.",
    story: "Network lists every request the page sent and the status code it got back. Right-click a row → Copy as cURL to repeat that exact request from your terminal.",
  },
] as const;

export function DevtoolsVisual() {
  const [tab, setTab] = useState(0);
  const [inspected, setInspected] = useState(false);
  const [n, setN] = useState(0);
  const pick = (i: number) => { setTab(i); setN((x) => x + 1); };
  return (
    <div className="viz viz-dev">
      <VizHead
        title="peek behind a web page"
        how={<>Click <b>Inspect</b> on the page first. Then try the three tabs underneath — each is a different behind-the-scenes view.</>}
      />
      <div className="browser">
        <div className="browser-bar"><i /><i /><i /><span className="mono url">example-quiz.page/q23</span></div>
        <div className="browser-page">
          <div className="fake-q">Q23. What is the value in the hidden input?</div>
          <div className="row" style={{ gap: 8 }}>
            <div className={`fake-input ${inspected ? "inspected" : ""}`}>[ type your answer ]</div>
            <button className="btn sm ghost" onClick={() => { setInspected(true); pick(0); }}>🔍 right-click → Inspect</button>
          </div>
        </div>
        <div className="dt">
          <div className="dt-tabs" role="tablist">
            {TABS.map((x, i) => (
              <button key={x.t} role="tab" className={i === tab ? "on" : ""} onClick={() => pick(i)} aria-selected={i === tab} title={x.tip}>{x.t}</button>
            ))}
            <span className="dt-hint mono"><Tip tip="On a real computer: press F12, or Ctrl+Shift+I (Windows/Linux), or Cmd+Option+I (Mac). Or right-click anything → Inspect.">how do I open this for real?</Tip></span>
          </div>
          <pre className="dt-body" key={tab}>
            {tab === 0 && (
              <>
                {"<div class=\"question\">\n  <p>Q23. What is the value…</p>\n  "}
                <mark>{"<input type=\"hidden\" value=\"k7x2q9\">"}</mark>
                {"\n  <input type=\"text\">\n</div>"}
              </>
            )}
            {tab === 1 && (
              <>
                {"> document.querySelector('input[type=hidden]').value\n"}
                <mark>{"< 'k7x2q9'"}</mark>
                {"\n> document.querySelectorAll('li.sale').length\n< 3"}
              </>
            )}
            {tab === 2 && (
              <>
                {"Name           Status  Type\n"}
                {"q23            200     document\n"}
                <mark>{"check-answer   200     fetch    ← right-click → Copy as cURL"}</mark>
                {"\nstyle.css      200     stylesheet"}
              </>
            )}
          </pre>
        </div>
      </div>
      <Narrator k={n}>
        {n === 0 ? "Nothing opened yet. The box on the page looks empty — let's see what's behind it." : TABS[tab].story}
      </Narrator>
      <p className="mono faint" style={{ fontSize: ".72rem", margin: 0 }}>Changes you make in DevTools only affect your own screen. Reload and they're gone.</p>
    </div>
  );
}
