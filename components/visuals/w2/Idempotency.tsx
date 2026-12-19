"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Order = { id: string; key: string | null };
type Ev = { kind: "pay" | "retry"; text: string; dup: boolean };

export function IdempotencyVisual() {
  const [useKey, setUseKey] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [attempt, setAttempt] = useState<{ key: string | null } | null>(null);
  const [events, setEvents] = useState<Ev[]>([]);
  const [last, setLast] = useState("start");

  const server = (key: string | null) => {
    if (key) {
      const seen = orders.find((o) => o.key === key);
      if (seen) return { order: seen, dup: false, replay: true };
    }
    const order = { id: `ord_${100 + orders.length + 1}`, key };
    setOrders((os) => [...os, order]);
    return { order, dup: orders.some((o) => !o.key) && !key && attempt !== null, replay: false };
  };

  const pay = () => {
    const key = useKey ? `key-${Math.random().toString(36).slice(2, 7)}` : null;
    const r = server(key);
    setAttempt({ key });
    setEvents((e) => [...e, { kind: "pay", text: `POST /orders ${key ? `Idempotency-Key: ${key}` : "(no key)"} → created ${r.order.id}, but the reply was lost on the way back`, dup: false }]);
    setLast("pay" + Date.now());
  };
  const retry = () => {
    if (!attempt) return;
    const r = server(attempt.key);
    setEvents((e) => [...e, { kind: "retry", text: r.replay ? `retry with the same key → server finds ${r.order.id} and returns it again (no new charge)` : `retry (no key) → server can't tell it's a repeat, creates ${r.order.id}`, dup: !r.replay }]);
    setLast((r.replay ? "replay" : "dup") + Date.now());
  };
  const reset = () => { setOrders([]); setAttempt(null); setEvents([]); setLast("start"); };
  const charged = orders.length * 500;

  const say = last.startsWith("pay")
    ? "The order was created, but the reply got lost. The app can't tell whether it worked, so the only sensible move is to retry."
    : last.startsWith("dup")
      ? `Without a key, the server sees the retry as a brand-new order. The customer has now paid ₹${charged} for one thing.`
      : last.startsWith("replay")
        ? "The same Idempotency-Key told the server “I've seen this exact request”. It replied with the saved order instead of creating another. One order, one charge."
        : "A shop's checkout sends “create order” to the API. Networks drop replies sometimes. Press Pay, then retry as if the reply never arrived.";

  return (
    <div className="viz">
      <VizHead
        title="retrying a payment safely"
        how={<>Press Pay, then Retry. Try it with and without an{" "}
          <Tip tip="A unique ID the client makes up and sends with the request. If the same ID comes again, the server returns the first result instead of acting twice.">Idempotency-Key</Tip>.</>}
      />
      <div className="vx-row">
        <label className="switch"><input type="checkbox" checked={useKey} onChange={(e) => { setUseKey(e.target.checked); reset(); }} /><span className="switch-ui" aria-hidden /><span>send an Idempotency-Key</span></label>
        <button className="btn sm yellow" onClick={pay}>Pay ₹500</button>
        <button className="btn sm ghost" onClick={retry} disabled={!attempt}>Retry (reply was lost)</button>
        <button className="linkbtn" onClick={reset}>reset</button>
      </div>
      <pre className="vx-log" aria-live="polite">
        {events.length === 0 && <span className="warn">(nothing sent yet)</span>}
        {events.map((e, i) => <span key={i} className={e.dup ? "err" : ""}>{e.text}</span>)}
      </pre>
      <div className="vx-cols">
        <div className={`vx-box ${orders.length > (useKey ? 0 : 1) && !useKey && events.some((e) => e.dup) ? "bad" : orders.length ? "good" : ""}`}>
          <span className="vx-h">orders in the database</span>
          <span className="vx-big">{orders.length}</span>
          <span className="mono" style={{ fontSize: ".75rem" }}>{orders.map((o) => o.id).join(", ") || "none"}</span>
        </div>
        <div className="vx-box">
          <span className="vx-h">customer charged</span>
          <span className="vx-big">₹{charged}</span>
        </div>
      </div>
      <Narrator k={last} tone={last.startsWith("dup") ? "bad" : last.startsWith("replay") ? "good" : "info"}>{say}</Narrator>
    </div>
  );
}
