"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Opt = "i" | "post" | "auth";
const OPTS: { id: Opt; flag: string; label: string; tip: string }[] = [
  { id: "i", flag: "-i", label: "show headers (-i)", tip: "-i includes the response's status line and headers before the body." },
  { id: "post", flag: "-X POST -d '{\"name\":\"Asha\"}' -H 'Content-Type: application/json'", label: "send data (POST)", tip: "-X POST changes the method, -d attaches a body, -H adds a header saying the body is JSON." },
  { id: "auth", flag: "-H 'Authorization: Bearer abc123'", label: "add a token (-H)", tip: "-H adds any header. APIs usually expect your key in an Authorization header like this." },
];

export function CurlVisual() {
  const [on, setOn] = useState<Set<Opt>>(new Set());
  const [last, setLast] = useState<Opt | null>(null);
  const toggle = (o: Opt) => { setOn((s) => { const n = new Set(s); if (n.has(o)) n.delete(o); else n.add(o); return n; }); setLast(o); };
  const post = on.has("post"), auth = on.has("auth"), heads = on.has("i");
  const url = `https://httpbin.org/${post ? "post" : "get"}`;
  const cmd = ["curl", ...OPTS.filter((o) => on.has(o.id)).map((o) => o.flag), url].join(" ");

  const headersEcho: Record<string, string> = { Host: "httpbin.org" };
  if (post) headersEcho["Content-Type"] = "application/json";
  if (auth) headersEcho["Authorization"] = "Bearer abc123";
  const body = JSON.stringify({ ...(post ? { json: { name: "Asha" } } : {}), headers: headersEcho, url }, null, 2);

  const say: Record<Opt, [string, string]> = {
    i: ["Now the reply starts with the status line (HTTP/2 200) and headers like Content-Type. GA1 hid a code in one of these.", "Headers hidden again — you only see the body."],
    post: ["The request is now a POST carrying JSON. httpbin echoes it back under “json”, which is how you check your data arrived intact.", "Back to a plain GET — no body sent."],
    auth: ["The Authorization header went along with the request. httpbin shows it in “headers”, proving the server received it.", "Token removed."],
  };

  return (
    <div className="viz viz-curl">
      <VizHead
        title="build a curl command"
        how={<>Switch options on and off. Watch the command change, and what{" "}
          <Tip tip="httpbin.org is a free practice server that echoes back whatever you send, so you can see exactly what went out.">httpbin</Tip> sends back.</>}
      />
      <div className="bug-btns">
        {OPTS.map((o) => (
          <button key={o.id} className={`scenario ${on.has(o.id) ? "on" : ""}`} onClick={() => toggle(o.id)} aria-pressed={on.has(o.id)} title={o.tip}>
            {on.has(o.id) ? "✓ " : ""}{o.label}
          </button>
        ))}
      </div>
      <pre className="pipe-cmd">$ {cmd}</pre>
      <pre className="curl-out" key={cmd}>
        {heads && <span className="curl-heads">{"HTTP/2 200\ncontent-type: application/json\ncontent-length: 312\n\n"}</span>}
        {body}
      </pre>
      <Narrator k={cmd} tone="info">
        {last ? say[last][on.has(last) ? 0 : 1] : "A plain curl does a GET and prints only the body. httpbin replies with what it saw: your headers and the URL."}
      </Narrator>
    </div>
  );
}
