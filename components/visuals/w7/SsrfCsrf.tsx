"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const URLS = [
  { id: "pub", label: "https://images.example.com/cat.png", internal: false, allowed: true, out: "🐱 preview image" },
  { id: "admin", label: "http://localhost:8080/admin", internal: true, allowed: false, out: "the internal admin page" },
  { id: "meta", label: "http://169.254.169.254/latest/meta-data/", internal: true, allowed: false, out: "the cloud server's own credentials" },
] as const;

export function SsrfCsrfVisual() {
  const [mode, setMode] = useState<"ssrf" | "csrf">("ssrf");
  const [url, setUrl] = useState<(typeof URLS)[number]["id"]>("meta");
  const [allow, setAllow] = useState(false);
  const [samesite, setSamesite] = useState(false);
  const [csrfToken, setCsrfToken] = useState(false);
  const u = URLS.find((x) => x.id === url)!;
  const ssrfBad = mode === "ssrf" && u.internal && !allow;
  const csrfBad = mode === "csrf" && !samesite && !csrfToken;
  return (
    <div className="viz">
      <VizHead
        title="tricking a server, tricking a browser"
        how={<><Tip tip="Server-Side Request Forgery: your server fetches a URL the user gave it, and so reaches places the user never could.">SSRF</Tip> makes <i>your server</i> fetch for the attacker.{" "}
          <Tip tip="Cross-Site Request Forgery: a hostile page makes a logged-in user's browser send a request to your site, cookie and all.">CSRF</Tip> makes <i>the victim's browser</i> act for the attacker.</>}
      />
      <Pick value={mode} set={setMode} options={[{ id: "ssrf", label: "SSRF: a link-preview feature" }, { id: "csrf", label: "CSRF: a 'change email' form" }]} />
      {mode === "ssrf" ? (
        <>
          <div className="vx-box"><span className="vx-h">URL the user pastes for a preview</span>
            <Pick mono value={url} set={setUrl} options={URLS.map((x) => ({ id: x.id, label: x.label }))} />
          </div>
          <Toggle on={allow} set={setAllow}>only fetch from an allow-list of hosts (and never internal addresses)</Toggle>
          <div className="vx-flow">
            <div className="vx-step">😈 attacker<small>sends the URL</small></div><span className="vx-arrow">→</span>
            <div className="vx-step on">🖥️ your server<small>{allow && !u.allowed ? "refuses" : "fetches it"}</small></div><span className="vx-arrow">→</span>
            <div className={`vx-step ${ssrfBad ? "bad" : allow && !u.allowed ? "off" : "good"}`}>{u.internal ? "🏠 inside your network" : "🌍 public web"}<small>{allow && !u.allowed ? "never reached" : u.out}</small></div>
          </div>
        </>
      ) : (
        <>
          <div className="vx-cols">
            <Toggle on={samesite} set={setSamesite}>session cookie has SameSite=Lax</Toggle>
            <Toggle on={csrfToken} set={setCsrfToken}>form needs a secret CSRF token</Toggle>
          </div>
          <div className="vx-flow">
            <div className="vx-step">😈 evil-quiz.site<small>hidden form: email=attacker@x</small></div><span className="vx-arrow">→</span>
            <div className="vx-step on">🧑 victim's browser<small>{samesite ? "doesn't attach the cookie cross-site" : "attaches the session cookie automatically"}</small></div><span className="vx-arrow">→</span>
            <div className={`vx-step ${csrfBad ? "bad" : "good"}`}>🏦 yoursite.com<small>{csrfBad ? "email changed to attacker's 😱" : samesite ? "not logged in → refused" : "token missing → refused"}</small></div>
          </div>
        </>
      )}
      <Narrator k={`${mode}${url}${allow}${samesite}${csrfToken}`} tone={(mode === "ssrf" ? ssrfBad : csrfBad) ? "bad" : "good"}>
        {mode === "ssrf"
          ? ssrfBad ? `Your server can reach things the attacker can't, and it just fetched ${u.out} for them. This is why SSRF counts as broken access control.`
            : allow && !u.allowed ? "Allow-list first: the server only talks to the exact hosts the feature needs. (Also watch redirects: a safe URL can redirect somewhere unsafe.)"
            : "A normal public image: fetched and previewed as intended."
          : csrfBad ? "The victim never saw a thing: their browser sent the cookie, and your server thought they asked for it. Also: never change state with a GET."
          : "Blocked. SameSite cookies are the main modern defence; CSRF tokens are the classic one. Using both is fine."}
      </Narrator>
    </div>
  );
}
