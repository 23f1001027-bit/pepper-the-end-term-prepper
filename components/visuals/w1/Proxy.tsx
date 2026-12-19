"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

export function ProxyVisual() {
  const [hosts, setHosts] = useState(false);
  const [proxy, setProxy] = useState(false);
  const [running, setRunning] = useState(true);
  const [n, setN] = useState(0);
  const bump = () => setN((x) => x + 1);

  const proxyDead = proxy && !running;
  const found = hosts;
  const ok = !proxyDead && found;

  let msg: string;
  let tone: "info" | "good" | "bad" = "info";
  if (proxyDead) { msg = "The browser sends everything to the proxy — but the proxy app is closed. Nothing loads, not even other websites. Turn the proxy setting off when you're done!"; tone = "bad"; }
  else if (!found) { msg = "Nobody knows the name app.test.local. It isn't a real website, and your hosts file has no entry for it, so the browser gives up: “can't find server”."; tone = "bad"; }
  else if (proxy) { msg = "The hosts file says app.test.local is your own computer, and the request passes through the proxy on its way — so the proxy's list shows it, and you could inspect or change it."; tone = "good"; }
  else { msg = "The hosts file says app.test.local means 127.0.0.1 (this computer), so the browser reaches your local app directly."; tone = "good"; }

  return (
    <div className="viz viz-proxy">
      <VizHead
        title="the journey of a request"
        how={<>You type <b className="mono">http://app.test.local:8000</b>. Flip the switches and follow the request.</>}
      />
      <div className="row" style={{ gap: 14 }}>
        <label className="switch"><input type="checkbox" checked={hosts} onChange={() => { setHosts((v) => !v); bump(); }} /><span className="switch-ui" aria-hidden /><span className="mono"><Tip tip="/etc/hosts (or C:\Windows\System32\drivers\etc\hosts): a tiny address book your computer checks before asking the internet.">hosts file</Tip>: 127.0.0.1 app.test.local</span></label>
        <label className="switch"><input type="checkbox" checked={proxy} onChange={() => { setProxy((v) => !v); bump(); }} /><span className="switch-ui" aria-hidden /><span className="mono">browser uses a <Tip tip="A proxy is a middleman: the browser sends requests to it, and it forwards them. Tools like Burp Suite are proxies, so they can show you every request.">proxy</Tip> (127.0.0.1:8080)</span></label>
        {proxy && <label className="switch"><input type="checkbox" checked={running} onChange={() => { setRunning((v) => !v); bump(); }} /><span className="switch-ui" aria-hidden /><span className="mono">proxy app is running</span></label>}
      </div>
      <div className="journey" key={n}>
        <span className="hop">🌐 browser</span>
        <span className={`hop-arrow ${proxyDead ? "bad" : ""}`}>→</span>
        {proxy && <><span className={`hop ${running ? "ok" : "bad"}`}>🕵️ proxy {running ? "(sees it)" : "(closed!)"}</span><span className={`hop-arrow ${proxyDead ? "bad" : ""}`}>→</span></>}
        <span className={`hop ${proxyDead ? "dim" : found ? "ok" : "bad"}`}>📖 who is app.test.local? {found ? "→ 127.0.0.1" : "→ ???"}</span>
        <span className={`hop-arrow ${ok ? "" : "bad"}`}>→</span>
        <span className={`hop ${ok ? "ok" : "dim"}`}>💻 your app on port 8000 {ok ? "✓" : ""}</span>
      </div>
      <Narrator k={n} tone={tone}>{msg}</Narrator>
    </div>
  );
}
