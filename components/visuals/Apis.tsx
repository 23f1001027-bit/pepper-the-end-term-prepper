"use client";
import { useState } from "react";

export function ApisVisual() {
  const [allow, setAllow] = useState(false);
  const [preflight, setPreflight] = useState(true);
  const browserOk = allow;
  return (
    <div className="viz viz-apis">
      <div className="viz-label mono">Interactive · the CORS bouncer</div>
      <div className="row" style={{ gap: 16 }}>
        <label className="switch"><input type="checkbox" checked={allow} onChange={() => setAllow((a) => !a)} /><span className="switch-ui" aria-hidden /><span className="mono">server sends Access-Control-Allow-Origin</span></label>
        <label className="switch"><input type="checkbox" checked={preflight} onChange={() => setPreflight((a) => !a)} /><span className="switch-ui" aria-hidden /><span className="mono">POST with JSON (needs preflight)</span></label>
      </div>
      <div className="cors-stage">
        <div className="actor"><div className="actor-box">🌐 Page on<br /><b className="mono">pepper.app</b></div></div>
        <div className="cors-mid">
          {preflight && <div className={`pkt ${browserOk ? "ok" : "bad"}`}>OPTIONS (may I?) {browserOk ? "✓" : "✗"}</div>}
          <div className={`pkt ${browserOk ? "ok" : "bad"}`}>{preflight ? "POST /sentiment" : "GET /api"} {browserOk ? "→ page reads JSON ✓" : "→ blocked by browser ✗"}</div>
          <div className="bouncer" title="The browser enforces CORS">🧍 browser bouncer</div>
        </div>
        <div className="actor"><div className="actor-box">🖥 API on<br /><b className="mono">api.other.com</b></div></div>
      </div>
      <div className="cors-curl mono"><span className="tag green">curl</span> no bouncer — always gets the response. That's why “it works in curl”.</div>
      <div className="where">
        {[
          { t: "127.0.0.1:8000", d: "Only this machine", c: "ink" },
          { t: "0.0.0.0:8000", d: "All my network interfaces (still needs routing/firewall)", c: "blue" },
          { t: "https://x.ngrok.app", d: "Public tunnel → my port", c: "pink" },
          { t: "https://x.vercel.app/api", d: "Serverless: runs on demand, no memory between calls", c: "green" },
        ].map((w) => (
          <div key={w.t} className="where-item"><span className={`tag ${w.c}`}>{w.t}</span><span className="mono faint">{w.d}</span></div>
        ))}
      </div>
    </div>
  );
}
