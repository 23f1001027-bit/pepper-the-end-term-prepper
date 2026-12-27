"use client";
import { useMemo, useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

/* ───────── Streaming bytes ───────── */
const TEXT = "Hi 👋 नमस्ते!";
export function StreamBytesVisual() {
  const [size, setSize] = useState(5);
  const [keep, setKeep] = useState(false);
  const { chunks, parts } = useMemo(() => {
    const b = new TextEncoder().encode(TEXT), chunks: Uint8Array[] = [];
    for (let i = 0; i < b.length; i += size) chunks.push(b.slice(i, i + size));
    const one = new TextDecoder();
    return { chunks, parts: chunks.map((c, i) => (keep ? one.decode(c, { stream: i < chunks.length - 1 }) : new TextDecoder().decode(c))) };
  }, [size, keep]);
  const text = parts.join(""), ok = text === TEXT;
  return (
    <div className="viz">
      <VizHead title="a reply that arrives in pieces" how={<>The message is <b>{TEXT}</b>. An emoji takes 4 bytes and each Hindi character takes 3, so a piece can end <b>in the middle of one</b>. Change the piece size, then fix the reader.</>} />
      <label className="vx-row">bytes per piece <input type="range" min={3} max={12} value={size} onChange={(e) => setSize(+e.target.value)} aria-label="bytes per piece" /> <b className="mono">{size}</b></label>
      <div className="vx-docs">{chunks.map((c, i) => <div key={i} className={`vx-doc ${parts[i].includes("\uFFFD") ? "bad" : ""}`}><b>piece {i + 1}</b><code>{[...c].map((x) => x.toString(16).padStart(2, "0")).join(" ")}</code><br />→ “{parts[i]}”</div>)}</div>
      <span className="vx-row"><Toggle on={keep} set={setKeep}>keep unfinished bytes for the next piece</Toggle><Tip tip="In JavaScript: one TextDecoder with { stream: true }. In Python: codecs.getincrementaldecoder('utf-8').">what’s this?</Tip></span>
      <div className={`vx-box ${ok ? "good" : "bad"}`}><span className="vx-h">what the reader sees</span><b>{text}</b></div>
      <Narrator k={`${size}${keep}`} tone={ok ? "good" : "bad"}>
        {keep ? "Leftover bytes wait until the rest arrives, so the text is right at any size." : ok ? "Lucky: with this size, no piece ends inside a character. Try another size." : "Each � is a character that was cut in half and read as two broken pieces."}
      </Narrator>
    </div>
  );
}

/* ───────── Two containers ───────── */
export function ComposeNetVisual() {
  const [addr, setAddr] = useState<"localhost:6379" | "redis:6379">("localhost:6379");
  const [wait, setWait] = useState(false);
  const [vol, setVol] = useState(false);
  const [n, setN] = useState(0);
  const [msg, setMsg] = useState("start");
  const found = addr === "redis:6379";
  const visit = () => { if (!found) return setMsg("lost"); setN(n + 1); setMsg("ok"); };
  const fresh = () => { const left = vol ? n : 0; setN(left); setMsg(!found ? "lost" : wait ? (left || !n ? "kept" : "wiped") : "early"); };
  return (
    <div className="viz">
      <VizHead title="an app and its counter" how={<>Two containers: <b>api</b> counts visits, and <b>redis</b> stores the number. Get visits working, then recreate both and keep the count.</>} />
      <div className="vx-flow">
        <div className="vx-step">api<small>port 8000</small></div><span className="vx-arrow">→ {addr} →</span>
        <div className={`vx-step ${found ? "good" : "off"}`}>redis<small>count: {n}</small></div>
      </div>
      <span className="vx-h">where should the api look for redis?</span>
      <Pick mono value={addr} set={(v) => { setAddr(v); setMsg("start"); }} options={[{ id: "localhost:6379", label: "localhost:6379" }, { id: "redis:6379", label: "redis:6379" }]} />
      <span className="vx-row"><Toggle on={wait} set={setWait}>wait until redis is healthy</Toggle><Tip tip="In compose.yaml: a healthcheck on redis, and depends_on with condition: service_healthy on the api.">what’s this?</Tip></span>
      <span className="vx-row"><Toggle on={vol} set={setVol}>save redis data in a volume</Toggle><Tip tip="Storage that lives outside the container, so deleting the container doesn't delete it. Redis must be set to save to it.">what’s this?</Tip></span>
      <div className="vx-row"><button type="button" className="btn sm yellow" onClick={visit}>Visit the page</button><button type="button" className="btn sm ghost" onClick={fresh}>Recreate both containers</button></div>
      <Narrator k={`${addr}${wait}${vol}${n}${msg}`} tone={msg === "ok" || msg === "kept" ? "good" : msg === "start" ? "info" : "bad"}>
        {msg === "lost" ? "Connection refused. Inside a container, localhost means that container itself. There's no Redis in the api container."
          : msg === "ok" ? `Visit number ${n}. Compose gives each service a name that the others can use, so “redis” just works.`
          : msg === "early" ? "The api started first, found nobody there and crashed. Started isn't the same as ready." + (vol ? "" : " The count is gone too: it lived inside the old container.")
          : msg === "wiped" ? "It came back cleanly, but the count is 0. The data was inside the container you threw away."
          : msg === "kept" ? `Back up, and the count is still ${n}.${vol ? " The volume outlived the container." : ""}` : "Try a visit."}
      </Narrator>
    </div>
  );
}

/* ───────── Middleware order ───────── */
type Req = "normal" | "preflight" | "busy";
export function MiddlewareOnionVisual() {
  const [corsOut, setCorsOut] = useState(false);
  const [req, setReq] = useState<Req>("normal");
  const layers = corsOut ? ["request ID", "CORS", "rate limit"] : ["request ID", "rate limit", "CORS"];
  const stop = req === "busy" ? "rate limit" : req === "preflight" ? "CORS" : "route";
  const path = [...layers, "route"], at = path.indexOf(stop);
  const seesCors = path.slice(0, at + 1).includes("CORS");
  const bad = req === "busy" && !seesCors, waste = req === "preflight" && !corsOut;
  return (
    <div className="viz">
      <VizHead title="layers around your app" how={<>Every request passes through the layers from the outside in, and the reply goes back out the same way. Move <Tip tip="The headers that tell a browser which websites may read this reply.">CORS</Tip> and try each request.</>} />
      <Pick value={req} set={setReq} options={[{ id: "normal", label: "a normal request" }, { id: "preflight", label: "a preflight (OPTIONS)" }, { id: "busy", label: "one request too many" }]} />
      <Toggle on={corsOut} set={setCorsOut}>put CORS <b>outside</b> the rate limit</Toggle>
      <div className="vx-flow">{path.map((l, i) => <div key={l} className={`vx-step ${i > at ? "off" : i === at ? (req === "busy" ? "bad" : "good") : "on"}`}>{l === "route" ? "your code" : l}<small>{i > at ? "never reached" : i === at ? "answers here" : "passes on"}</small></div>)}</div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">status</span><span className="vx-big">{req === "busy" ? 429 : 200}</span></div>
        <div className={`vx-box ${bad ? "bad" : "good"}`}><span className="vx-h">what the web page is told</span><b>{bad ? "“Blocked by CORS policy”" : req === "busy" ? "429: too many requests" : req === "preflight" ? "Go ahead, send the real one" : "The data"}</b></div>
      </div>
      <Narrator k={`${req}${corsOut}`} tone={bad ? "bad" : "info"}>
        {bad ? "The limiter said no before CORS could add its headers, so the browser hides the real reason and blames CORS. A confusing afternoon awaits."
          : req === "busy" ? "Now the refusal passes back through CORS, so the page can see it's a 429 and wait a bit."
          : waste ? "It works, but the browser's permission check used up one of the visitor's allowed requests."
          : req === "preflight" ? "CORS answers the permission check itself, before the limiter counts it."
          : "The request ID is added first, so every later line in the log can mention it."}
      </Narrator>
    </div>
  );
}
