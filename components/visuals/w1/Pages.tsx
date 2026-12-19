"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const PAGE = "https://asha.github.io/portfolio/";
const REAL = "https://asha.github.io/portfolio/style.css";
const HREFS = [
  { h: "/style.css", tip: "Starts with / → from the root of the whole domain." },
  { h: "./style.css", tip: "./ → from the folder this page is in." },
  { h: "style.css", tip: "No slash → also from the folder this page is in." },
  { h: "/portfolio/style.css", tip: "From the root, but including the repo name." },
];
const HOST = [
  { t: "HTML, CSS, images", ok: true },
  { t: "JavaScript that runs in the browser", ok: true },
  { t: "A Python / FastAPI server", ok: false },
  { t: "A database", ok: false },
  { t: "A secret API key", ok: false },
];

export function PagesVisual() {
  const [i, setI] = useState(0);
  const resolved = new URL(HREFS[i].h, PAGE).href;
  const ok = resolved === REAL;
  return (
    <div className="viz viz-pages">
      <VizHead
        title="where does this link point?"
        how={<>Your page is at <b className="mono">asha.github.io/portfolio/</b> and <code>style.css</code> sits right next to it. Pick each way of writing the link and see where the browser goes.</>}
      />
      <div className="bug-btns">
        {HREFS.map((x, j) => (
          <button key={x.h} className={`scenario mono ${j === i ? "on" : ""}`} onClick={() => setI(j)} title={x.tip}>href=&quot;{x.h}&quot;</button>
        ))}
      </div>
      <div className={`resolve mono ${ok ? "ok" : "bad"}`} key={i}>
        <span className="faint">browser asks for →</span> <b>{resolved}</b> <span>{ok ? "✓ found" : "✗ 404, page has no styling"}</span>
      </div>
      <Narrator k={i} tone={ok ? "good" : "bad"}>
        {ok
          ? HREFS[i].h.startsWith("/")
            ? "Works — but only while the repo is called portfolio. A relative link like ./style.css keeps working even if you rename it."
            : "Works. A link without a leading / is read relative to the current page, so it stays inside /portfolio/."
          : "A leading / jumps to the root of asha.github.io and skips /portfolio/. That's the classic “my site has no CSS” on project sites."}
      </Narrator>
      <div className="viz-label mono" style={{ marginTop: 4 }}>
        Can GitHub Pages host it? <Tip tip="Pages only hands out files exactly as they are (a static site). Nothing runs on GitHub's side.">why?</Tip>
      </div>
      <div className="host-list">
        {HOST.map((h) => <span key={h.t} className={`host ${h.ok ? "ok" : "no"}`}>{h.ok ? "✓" : "✗"} {h.t}</span>)}
      </div>
    </div>
  );
}
