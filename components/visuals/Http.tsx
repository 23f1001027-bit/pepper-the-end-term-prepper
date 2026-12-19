"use client";
import { useState } from "react";

const FAMILIES = [
  { code: "2xx", c: "green", face: "😊", t: "Success", eg: "200 OK · 201 Created", d: "The server did what you asked." },
  { code: "3xx", c: "blue", face: "👉", t: "Redirect", eg: "301 Moved · 302 Found", d: "It's somewhere else — follow the Location header (curl -L)." },
  { code: "4xx", c: "yellow", face: "🙅", t: "Your request's fault", eg: "400 · 401 · 403 · 404 · 415 · 422", d: "Fix the request: URL, auth, body, Content-Type." },
  { code: "5xx", c: "red", face: "🔥", t: "Server's fault", eg: "500 · 502 · 503", d: "The server (or something behind it) broke." },
  { code: "—", c: "ink", face: "📭", t: "No reply at all", eg: "timeout · DNS failure · refused", d: "No HTTP response arrived. Not a status code!" },
];

export function HttpVisual() {
  const [sel, setSel] = useState(0);
  const f = FAMILIES[sel];
  return (
    <div className="viz viz-http">
      <div className="envelopes">
        <div className="env req">
          <div className="env-flap" />
          <div className="mono env-h">REQUEST</div>
          <div className="mono"><b>POST</b> /sentiment</div>
          <div className="mono faint">Host: api.example.com</div>
          <div className="mono faint">Content-Type: application/json</div>
          <div className="mono env-body">{`{"sentences": ["I love this!"]}`}</div>
        </div>
        <div className="env-arrow" aria-hidden><span>→</span><span>←</span></div>
        <div className="env res">
          <div className="mono env-h">RESPONSE</div>
          <div className="mono"><b className="ok">200</b> OK</div>
          <div className="mono faint">Content-Type: application/json</div>
          <div className="mono faint">Access-Control-Allow-Origin: *</div>
          <div className="mono env-body">{`{"results": [{"sentiment": "happy"}]}`}</div>
        </div>
      </div>
      <div className="viz-label mono">Interactive · status code families</div>
      <div className="families">
        {FAMILIES.map((x, i) => (
          <button key={x.code} className={`fam tag ${x.c} ${i === sel ? "sel" : ""}`} onClick={() => setSel(i)} aria-pressed={i === sel}>
            {x.face} {x.code}
          </button>
        ))}
      </div>
      <div className="fam-detail" key={sel}>
        <strong>{f.t}</strong> <span className="mono faint">{f.eg}</span>
        <p>{f.d}</p>
      </div>
    </div>
  );
}
