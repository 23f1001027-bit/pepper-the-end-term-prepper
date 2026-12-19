"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type R = { id: number; path: string; status: number; ms: number };
const PATHS = ["/work", "/items/7", "/work", "/search"];

function p95(xs: number[]) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil(0.95 * s.length) - 1)];
}

export function ObserveVisual() {
  const [reqs, setReqs] = useState<R[]>([]);
  const [dbDown, setDbDown] = useState(false);
  const [last, setLast] = useState<string>("start");
  const send = (kind: "ok" | "slow" | "burst") => {
    setReqs((rs) => {
      const add: R[] = [];
      const n = kind === "burst" ? 10 : 1;
      for (let i = 0; i < n; i++) {
        const id = rs.length + add.length + 1;
        const status = dbDown ? 500 : 200;
        const ms = dbDown ? 30 + (id % 4) * 5 : kind === "slow" ? 1800 + (id % 3) * 200 : 40 + ((id * 37) % 60);
        add.push({ id, path: PATHS[id % PATHS.length], status, ms });
      }
      return [...rs, ...add].slice(-60);
    });
    setLast(kind + Date.now());
  };
  const total = reqs.length;
  const errors = reqs.filter((r) => r.status >= 500).length;
  const lat = reqs.map((r) => r.ms);
  const avg = lat.length ? Math.round(lat.reduce((a, b) => a + b, 0) / lat.length) : 0;
  const p = p95(lat);
  const slow = reqs.filter((r) => r.ms > 1000).length;

  let say = "Nothing has happened yet. Send a few requests and watch all three panels.";
  if (last.startsWith("ok") || last.startsWith("burst")) say = dbDown
    ? "Every request now fails with 500. The logs say why for each one, the error counter jumps, and /healthz reports the database is down, so the platform knows something is wrong."
    : `Each request wrote one log line (the diary) and bumped the counter (the scoreboard). The average is ${avg} ms.`;
  if (last.startsWith("slow")) say = slow === 1 && total > 2
    ? `One slow request barely moved the average (${avg} ms), but p95 jumped to ${p} ms. That's why dashboards watch p95: it shows the slow requests users actually notice.`
    : `Slow requests push p95 up to ${p} ms while the average says ${avg} ms. Find which ones were slow in the logs.`;
  if (last.startsWith("db")) say = dbDown
    ? "The database is down. /healthz checks it and now says 503, so the platform can alert you or restart things. Send a request to see the effect."
    : "Database is back; /healthz says OK again.";

  return (
    <div className="viz">
      <VizHead
        title="watch a live app"
        how={<>Send requests and break the database. Compare the{" "}
          <Tip tip="Logs: one line per event, with details. Good for “what happened to this request?”">logs</Tip>,{" "}
          <Tip tip="Metrics: running numbers over time, like counters and latency. Good for graphs and alerts.">metrics</Tip> and{" "}
          <Tip tip="A tiny endpoint that says whether the app and the things it depends on are OK.">health check</Tip>.</>}
      />
      <div className="vx-row">
        <button className="scenario" onClick={() => send("ok")}>➤ normal request</button>
        <button className="scenario" onClick={() => send("burst")}>➤➤ 10 requests</button>
        <button className="scenario" onClick={() => send("slow")}>🐢 slow request</button>
        <label className="switch"><input type="checkbox" checked={dbDown} onChange={(e) => { setDbDown(e.target.checked); setLast("db" + Date.now()); }} /><span className="switch-ui" aria-hidden /><span>database down</span></label>
        <button className="linkbtn" onClick={() => { setReqs([]); setLast("start"); }}>reset</button>
      </div>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">logs · the diary</span>
          <pre className="vx-log" aria-live="polite">
            {reqs.length === 0 && <span className="warn">(no requests yet)</span>}
            {reqs.slice(-8).map((r) => (
              <span key={r.id} className={r.status >= 500 ? "err" : r.ms > 1000 ? "warn" : ""}>
                {JSON.stringify({ level: r.status >= 500 ? "error" : "info", req_id: `r${r.id}`, path: r.path, status: r.status, ms: r.ms, ...(r.status >= 500 ? { error: "db timeout" } : {}) })}
              </span>
            ))}
          </pre>
        </div>
        <div className="vx-box">
          <span className="vx-h">metrics · the scoreboard</span>
          <pre className="vx-code">{`http_requests_total{status="200"} ${total - errors}\nhttp_requests_total{status="500"} ${errors}\nlatency_avg_ms      ${avg}\nlatency_p95_ms      ${p}`}</pre>
        </div>
        <div className={`vx-box ${dbDown ? "bad" : "good"}`}>
          <span className="vx-h">GET /healthz · the pulse</span>
          <pre className="vx-code">{dbDown ? 'HTTP 503\n{"status": "degraded",\n "db": "unreachable"}' : 'HTTP 200\n{"status": "ok",\n "db": "ok"}'}</pre>
        </div>
      </div>
      <Narrator k={last} tone={dbDown ? "bad" : "info"}>{say}</Narrator>
    </div>
  );
}
