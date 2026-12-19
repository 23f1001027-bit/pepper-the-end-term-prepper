"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const PAGES = ["https://app.example.com", "http://localhost:5173", "https://evil.example"] as const;
const POLICIES = [
  { id: "none", label: "no CORS setup", code: "# (no CORSMiddleware)" },
  { id: "one", label: "allow app.example.com", code: 'allow_origins=["https://app.example.com"]' },
  { id: "star", label: "allow everyone (*)", code: 'allow_origins=["*"]' },
] as const;
const KINDS = [
  { id: "simple", label: "plain GET", preflight: false, creds: false },
  { id: "json", label: "POST with JSON", preflight: true, creds: false },
  { id: "cookie", label: "GET with login cookie", preflight: false, creds: true },
] as const;

export function CorsCheckVisual() {
  const [page, setPage] = useState<(typeof PAGES)[number]>(PAGES[0]);
  const [policy, setPolicy] = useState<(typeof POLICIES)[number]["id"]>("none");
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("simple");
  const k = KINDS.find((x) => x.id === kind)!;

  const listed = policy === "star" || (policy === "one" && page === "https://app.example.com");
  const starWithCreds = policy === "star" && k.creds;
  const allowed = listed && !starWithCreds;
  const preflightFails = k.preflight && !allowed;
  const reachedServer = !preflightFails;

  let say: string;
  if (allowed) say = k.preflight
    ? `The browser first asked “may I?” with an OPTIONS request. The API said ${page} is allowed, so the real POST went out and the page got the data.`
    : `The API's reply carried Access-Control-Allow-Origin covering ${page}, so the browser let the page's JavaScript read it.`;
  else if (starWithCreds) say = "The API allows “*”, but this request carries a login cookie. Browsers refuse a wildcard when credentials are involved, so the page is blocked. List exact origins instead.";
  else if (preflightFails) say = `Sending JSON needs a preflight. The OPTIONS reply didn't allow ${page}, so the browser never sent the real request at all.`;
  else say = `The request reached the server and it even answered. But ${page} isn't on the guest list, so the browser hid the reply from the page and showed a CORS error.`;

  return (
    <div className="viz">
      <VizHead
        title="will the browser let the page read the reply?"
        how={<>Choose the page's{" "}
          <Tip tip="Where the page came from: scheme + host + port. https://app.example.com and http://localhost:5173 are different origins.">origin</Tip>, the API's CORS setting and the kind of request.</>}
      />
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">1 · Page running at</span>
          <div className="scenarios">{PAGES.map((p) => <button key={p} className={`scenario mono ${page === p ? "on" : ""}`} onClick={() => setPage(p)} aria-pressed={page === p}>{p.replace("https://", "")}</button>)}</div>
        </div>
        <div className="vx-box">
          <span className="vx-h">2 · API's CORS setting</span>
          <div className="scenarios">{POLICIES.map((p) => <button key={p.id} className={`scenario ${policy === p.id ? "on" : ""}`} onClick={() => setPolicy(p.id)} aria-pressed={policy === p.id}>{p.label}</button>)}</div>
        </div>
        <div className="vx-box">
          <span className="vx-h">3 · Request</span>
          <div className="scenarios">{KINDS.map((x) => <button key={x.id} className={`scenario ${kind === x.id ? "on" : ""}`} onClick={() => setKind(x.id)} aria-pressed={kind === x.id}>{x.label}</button>)}</div>
        </div>
      </div>
      <pre className="vx-code">{`app.add_middleware(CORSMiddleware, ${POLICIES.find((p) => p.id === policy)!.code})`}</pre>
      <div className="vx-flow" aria-label="What happens, step by step">
        <div className="vx-step on">page JS<small>fetch()</small></div>
        <span className="vx-arrow">→</span>
        {k.preflight && <><div className={`vx-step ${allowed ? "good" : "bad"}`}><Tip tip="Before a non-simple request, the browser sends OPTIONS to ask the API which origins, methods and headers it accepts.">preflight</Tip><small>OPTIONS {allowed ? "✓" : "✗"}</small></div><span className="vx-arrow">→</span></>}
        <div className={`vx-step ${reachedServer ? "good" : "off"}`}>API<small>{reachedServer ? "answers 200" : "never asked"}</small></div>
        <span className="vx-arrow">→</span>
        <div className={`vx-step ${allowed ? "good" : "bad"}`}>browser check<small>{allowed ? "origin allowed" : "not allowed"}</small></div>
        <span className="vx-arrow">→</span>
        <div className={`vx-step ${allowed ? "good" : "bad"}`}>page<small>{allowed ? "gets the data" : "CORS error"}</small></div>
      </div>
      <p className="faint" style={{ margin: 0, fontSize: ".82rem" }}>
        Meanwhile, <span className="mono">curl</span> from a terminal gets the full reply in every case: CORS is only enforced by browsers.
      </p>
      <Narrator k={`${page}${policy}${kind}`} tone={allowed ? "good" : "bad"}>{say}</Narrator>
    </div>
  );
}
