"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

type Keep = "none" | "memory" | "db";
const KEEPS: { id: Keep; label: string }[] = [
  { id: "none", label: "remembers nothing" },
  { id: "memory", label: "keys kept in memory" },
  { id: "db", label: "keys kept in a database" },
];
type Ev = { key?: string; amt?: number; t: string; crash?: true };
const EVENTS: Ev[] = [
  { key: "k1", amt: 500, t: "add ₹500" },
  { key: "k2", amt: -200, t: "take ₹200" },
  { key: "k2", amt: -200, t: "take ₹200 (sent again: the reply got lost)" },
  { t: "💥 the server crashes and restarts", crash: true },
  { key: "k1", amt: 500, t: "add ₹500 (sent again after the crash)" },
  { key: "k3", amt: 100, t: "add ₹100" },
];
const RIGHT = 400;

function run(keep: Keep, upto: number) {
  let bal = 0;
  let seen = new Set<string>();
  const log = EVENTS.slice(0, upto).map((e) => {
    if (e.crash) { if (keep === "memory") seen = new Set(); return { e, applied: false }; }
    const repeat = keep !== "none" && seen.has(e.key!);
    if (!repeat) { bal += e.amt!; seen.add(e.key!); }
    return { e, applied: !repeat };
  });
  return { bal, log, seen: [...seen] };
}

export function CrashLedgerVisual() {
  const [keep, setKeep] = useState<Keep>("none");
  const [n, setN] = useState(0);
  const { bal, log, seen } = run(keep, n);
  const end = n === EVENTS.length;
  const lastRow = log[n - 1];
  const twice = lastRow?.applied && EVENTS.slice(0, n - 1).some((x) => x.key && x.key === lastRow.e.key);
  return (
    <div className="viz">
      <VizHead
        title="same message twice, then a crash"
        how={<>A wallet gets six events. Each request carries an{" "}
          <Tip tip="A unique id for one request. If the same id shows up again, it's a repeat, not a new request.">idempotency key</Tip>{" "}
          (k1, k2…). Choose what the server remembers, then press <b>Next event</b>. The balance itself is always saved.</>}
      />
      <Pick value={keep} set={(v) => { setKeep(v); setN(0); }} options={KEEPS} />
      <div style={{ display: "grid", gap: 4 }}>
        {EVENTS.map((e, i) => {
          const r = log[i];
          return (
            <div key={i} className={`vx-step ${!r ? "off" : e.crash ? "bad" : r.applied ? "on" : "good"}`} style={{ textAlign: "left", display: "flex", gap: 8, justifyContent: "space-between" }}>
              <span>{e.key && <b className="mono">{e.key} </b>}{e.t}</span>
              <span className="mono" style={{ fontSize: ".72rem", whiteSpace: "nowrap" }}>{!r ? "" : e.crash ? "" : r.applied ? "applied" : "skipped"}</span>
            </div>
          );
        })}
      </div>
      <div className="vx-cols">
        <div className={`vx-box ${end ? (bal === RIGHT ? "good" : "bad") : ""}`}><span className="vx-h">balance{end ? ` · should be ₹${RIGHT}` : ""}</span><span className="vx-big">₹{bal}</span></div>
        <div className="vx-box"><span className="vx-h">keys it remembers</span><b className="mono">{keep === "none" ? "none, ever" : seen.join(", ") || "none"}</b></div>
      </div>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" disabled={end} onClick={() => setN((x) => x + 1)}>Next event →</button>
        <button type="button" className="btn sm ghost" onClick={() => setN(0)}>↺ Start over</button>
      </div>
      <Narrator k={`${keep}${n}`} tone={end ? (bal === RIGHT ? "good" : "bad") : twice ? "bad" : "info"}>
        {end ? keep === "db" ? "₹400, exactly right. Messages arrived twice and the server died halfway, and each request still counted once."
            : `₹${bal} instead of ₹${RIGHT}. ${keep === "none" ? "Every repeat was treated as new." : "The keys worked until the crash wiped them. A memory that disappears isn't a record."} Try the next option.`
          : !n ? "Nothing has arrived yet."
          : lastRow.e.crash ? keep === "memory" ? "The restart wiped the server's memory, keys included. Watch the next message." : keep === "db" ? "The server restarted, but the keys were in the database, so it still knows what it has done." : "It had nothing to forget."
          : twice ? `${lastRow.e.key} was already handled, but the server doesn't know that, so it applied it again.`
          : lastRow.applied ? `${lastRow.e.key} is new, so it's applied.` : `${lastRow.e.key} was seen before, so nothing changes. That's what “idempotent” means.`}
      </Narrator>
    </div>
  );
}
