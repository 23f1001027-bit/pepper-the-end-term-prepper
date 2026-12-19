"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

const WHERE = [
  {
    addr: "127.0.0.1:8000",
    tip: "127.0.0.1 (also called localhost) is “this computer”. :8000 is the port — like a door number for your program.",
    reach: [true, false, false],
    story: "Only programs on your own laptop can reach it. Your phone and the grader can't — to them, “localhost” means their own device.",
  },
  {
    addr: "0.0.0.0:8000",
    tip: "0.0.0.0 means “accept visitors from any network this computer is on” — not just from itself.",
    reach: [true, true, false],
    story: "Now other devices on the same Wi-Fi can reach it (if the firewall allows). Someone on the internet still can't.",
  },
  {
    addr: "https://x.ngrok.app",
    tip: "ngrok gives your laptop a temporary public web address and forwards visitors to your port.",
    reach: [true, true, true],
    story: "Anyone on the internet can reach it — but only while your laptop and ngrok keep running. Close the lid and it's gone.",
  },
  {
    addr: "https://x.vercel.app/api",
    tip: "Vercel runs your code on its servers whenever a request comes in (“serverless”). Your laptop can be off.",
    reach: [true, true, true],
    story: "Anyone can reach it, any time. One catch: each request may start fresh, so it doesn't remember anything between calls unless you store it somewhere.",
  },
];
const PEOPLE = ["💻 You, on this laptop", "📱 Your phone, same Wi-Fi", "🌍 A grader on the internet"];

export function ApisVisual() {
  const [w, setW] = useState(0);
  const x = WHERE[w];
  return (
    <div className="viz viz-apis">
      <VizHead title="who can reach my API?" how={<>Your API is running. Click each address it could live at, and see who can reach it.</>} />
      <div className="where">
        {WHERE.map((y, j) => (
          <button key={y.addr} className={`where-btn mono ${j === w ? "on" : ""}`} onClick={() => setW(j)} aria-pressed={j === w}>{y.addr}</button>
        ))}
      </div>
      <p className="viz-setup mono"><Tip tip={x.tip}>What is {x.addr.replace("https://", "")}?</Tip></p>
      <div className="reach" key={w}>
        {PEOPLE.map((p, j) => (
          <div key={p} className={`reach-item ${x.reach[j] ? "ok" : "no"}`}>
            <span>{p}</span>
            <b>{x.reach[j] ? "✓ can reach it" : "✗ can't"}</b>
          </div>
        ))}
      </div>
      <Narrator k={w} tone={x.reach[2] ? "good" : "info"}>{x.story}</Narrator>
      <Cors />
    </div>
  );
}

function Cors() {
  const [from, setFrom] = useState<"page" | "curl">("page");
  const [allow, setAllow] = useState(false);
  const [n, setN] = useState(0);
  const blocked = from === "page" && !allow;
  const bump = () => setN((v) => v + 1);
  return (
    <div className="cors">
      <VizHead
        title="the browser's bouncer"
        how={<>A web page on one site wants data from an API on <i>another</i> site. Switch who's asking, and whether the server says “that site is allowed”.</>}
      />
      <div className="row" style={{ gap: 8 }}>
        <span className="mono faint">who's asking:</span>
        <button className={`btn sm ${from === "page" ? "yellow" : "ghost"}`} onClick={() => { setFrom("page"); bump(); }}>🌐 a web page</button>
        <button className={`btn sm ${from === "curl" ? "yellow" : "ghost"}`} onClick={() => { setFrom("curl"); bump(); }}>⌨️ curl in a terminal</button>
      </div>
      <label className="switch">
        <input type="checkbox" checked={allow} onChange={() => { setAllow((a) => !a); bump(); }} />
        <span className="switch-ui" aria-hidden />
        <span className="mono">
          server says other sites are allowed (
          <Tip tip="CORS is the browser's rule: a page from site A may only read replies from site B if site B says so, using a header called Access-Control-Allow-Origin.">CORS header</Tip>)
        </span>
      </label>
      <div className="cors-stage" key={`${from}-${allow}`}>
        <div className="actor"><div className="actor-box">{from === "page" ? <>🌐 page on<br /><b className="mono">mysite.app</b></> : <>⌨️ curl<br /><b className="mono">terminal</b></>}</div></div>
        <div className="cors-mid">
          <div className="pkt ok">request → ✓ reaches the server</div>
          <div className="pkt ok">← reply comes back</div>
          {from === "page" ? (
            <div className={`bouncer ${blocked ? "bad" : "ok"}`}>
              🧍 <Tip tip="The browser itself does this check — not the server. That's why the same request can work in curl but fail in a page.">browser bouncer</Tip>: {blocked ? "✗ hides the reply" : "✓ lets the page read it"}
            </div>
          ) : (
            <div className="bouncer ok">no bouncer outside a browser ✓</div>
          )}
        </div>
        <div className="actor"><div className="actor-box">🖥 API on<br /><b className="mono">api.other.com</b></div></div>
      </div>
      <Narrator k={n} tone={blocked ? "bad" : "good"}>
        {from === "curl"
          ? "curl isn't a browser, so nobody checks anything — it always gets the reply. That's why people say “but it works in curl!”."
          : allow
            ? "The server said “other sites are allowed”, so the browser handed the reply to the page. ✓"
            : "Surprise: the server did reply! But the browser hid the reply from the page, because the server never said this site was allowed. The fix goes on the server: add the CORS header."}
      </Narrator>
    </div>
  );
}
