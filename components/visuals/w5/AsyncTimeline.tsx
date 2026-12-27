"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

const TASKS = [
  { n: "Amazon", d: 2 }, { n: "Flipkart", d: 3 }, { n: "Croma", d: 1.5 },
  { n: "Reliance", d: 2.5 }, { n: "Vijay Sales", d: 2 }, { n: "Tata Cliq", d: 1 },
];
type Seg = { s: number; e: number; k: "ok" | "429" };

/** Tiny scheduler: start tasks while fewer than `limit` are running; the API refuses a 4th at once if rate-limited. */
function simulate(limit: number, rateLimited: boolean) {
  const dt = 0.1;
  const segs: Seg[][] = TASKS.map(() => []);
  const ready = TASKS.map(() => 0);
  const done = TASKS.map(() => false);
  const runEnd: (number | null)[] = TASKS.map(() => null);
  let t = 0, errors = 0;
  while (done.some((x) => !x) && t < 60) {
    TASKS.forEach((_, i) => { if (runEnd[i] !== null && t >= runEnd[i]! - 1e-9) { done[i] = true; runEnd[i] = null; } });
    for (let i = 0; i < TASKS.length; i++) {
      const running = runEnd.filter((x) => x !== null).length;
      if (done[i] || runEnd[i] !== null || ready[i] > t + 1e-9 || running >= limit) continue;
      if (rateLimited && running >= 3) { segs[i].push({ s: t, e: t + 0.3, k: "429" }); ready[i] = t + 1.3; errors++; continue; }
      runEnd[i] = t + TASKS[i].d; segs[i].push({ s: t, e: t + TASKS[i].d, k: "ok" });
    }
    t = Math.round((t + dt) * 10) / 10;
  }
  const total = Math.max(...segs.flat().map((x) => x.e));
  return { segs, total, errors };
}

export function AsyncTimelineVisual() {
  const [limit, setLimit] = useState(1);
  const [rl, setRl] = useState(false);
  const { segs, total, errors } = simulate(limit, rl);
  const seq = TASKS.reduce((s, x) => s + x.d, 0);
  const scale = Math.max(seq, total);
  return (
    <div className="viz">
      <VizHead
        title="waiting in parallel"
        how={<>An agent checks a laptop's price on six shops. Each check is mostly waiting for the network. Raise the{" "}
          <Tip tip="How many checks may be in progress at the same time. 1 = one after another.">concurrency limit</Tip>, then turn on the shop API's rate limit.</>}
      />
      <div className="vx-cols">
        <label className="vx-box"><span className="vx-h">run at most {limit} at a time</span><input type="range" min={1} max={6} value={limit} onChange={(e) => setLimit(+e.target.value)} /></label>
        <div className="vx-box"><span className="vx-h">price API</span><span className="vx-row"><Toggle on={rl} set={setRl}>allows only 3 at once (429 otherwise)</Toggle><Tip tip="The API answers “429 Too Many Requests” if more than 3 requests are in flight. We wait 1 s and retry.">what’s this?</Tip></span></div>
      </div>
      <div className="vx-gantt" role="img" aria-label={`Total time ${total.toFixed(1)} seconds`}>
        {TASKS.map((x, i) => (
          <div key={x.n} className="vx-gantt-row">
            <span className="mono">{x.n}</span>
            <div className="vx-gantt-track">
              {segs[i].map((g, j) => <span key={j} className="vx-gantt-bar" style={{ left: `${(g.s / scale) * 100}%`, width: `${((g.e - g.s) / scale) * 100}%`, ["--c" as string]: g.k === "ok" ? "var(--blue)" : "var(--red)" }} title={g.k === "ok" ? `${x.d} s` : "429, retry in 1 s"} />)}
            </div>
          </div>
        ))}
        <div className="vx-gantt-row"><span /><div className="mono faint" style={{ fontSize: ".64rem", display: "flex", justifyContent: "space-between" }}><span>0 s</span><span>{(scale / 2).toFixed(1)} s</span><span>{scale.toFixed(1)} s</span></div></div>
      </div>
      <div className="vx-cols">
        <div className={`vx-box ${total < seq * 0.5 ? "good" : ""}`}><span className="vx-h">total time</span><span className="vx-big">{total.toFixed(1)} s</span><span className="faint" style={{ fontSize: ".74rem" }}>one by one: {seq} s</span></div>
        <div className={`vx-box ${errors ? "bad" : ""}`}><span className="vx-h">429 errors</span><span className="vx-big">{errors}</span></div>
      </div>
      <Narrator k={`${limit}${rl}`} tone={errors ? "bad" : limit > 1 ? "good" : "info"}>
        {limit === 1 ? `One after another: ${seq} seconds, almost all of it spent waiting for replies.`
          : errors ? `Asking for ${limit} at once trips the API's limit: ${errors} refusals and retries. Setting the limit to 3 is just as fast and much politer.`
          : `${limit} at a time: done in ${total.toFixed(1)} s instead of ${seq} s. The checks don't depend on each other, so they can safely overlap.`}
      </Narrator>
    </div>
  );
}
