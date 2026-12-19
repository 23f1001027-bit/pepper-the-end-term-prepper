"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

type Scenario = {
  ask: string;
  method: "GET" | "POST";
  path: string;
  body?: string;
  status?: number;
  text?: string;
  family?: "2xx" | "3xx" | "4xx" | "5xx";
  extra?: string;
  resBody?: string;
  story: string;
};

const SCENARIOS: Scenario[] = [
  { ask: "A page that exists", method: "GET", path: "/notes", status: 200, text: "OK", family: "2xx", resBody: "<h1>My notes</h1>…", story: "The server found /notes and sent it back. 200 means “all good”." },
  { ask: "A page that doesn't exist", method: "GET", path: "/notez", status: 404, text: "Not Found", family: "4xx", resBody: "Not Found", story: "There's no /notez (typo!). 404 means the server is fine — it just has nothing at that address. A 4xx usually means: fix your request." },
  { ask: "Something private, not logged in", method: "GET", path: "/grades", status: 401, text: "Unauthorized", family: "4xx", resBody: '{"error": "login required"}', story: "/grades needs a login or key, and the request didn't have one. 401 means “who are you?”." },
  { ask: "Send data to a buggy server", method: "POST", path: "/sentiment", body: '{"text": "I love this!"}', status: 500, text: "Internal Server Error", family: "5xx", resBody: "Internal Server Error", story: "Your request was fine, but the server's own code crashed. A 5xx means: the problem is on the server's side." },
  { ask: "Send data that works", method: "POST", path: "/sentiment", body: '{"text": "I love this!"}', status: 200, text: "OK", family: "2xx", resBody: '{"sentiment": "happy"}', story: "You sent some text (POST) and the server replied with its answer. Same 200 “all good”, this time with data." },
  { ask: "A page that moved", method: "GET", path: "/old-notes", status: 301, text: "Moved Permanently", family: "3xx", extra: "Location: /notes", resBody: "", story: "The server says “that lives at /notes now”. Browsers follow this automatically; with curl you add -L." },
  { ask: "A server that's switched off", method: "GET", path: "/notes", story: "Nothing came back at all — not even an error code. “Connection refused” or a timeout means the server isn't running or can't be reached." },
];

const FAMILIES = [
  { f: "2xx", c: "green", t: "worked" },
  { f: "3xx", c: "blue", t: "look elsewhere" },
  { f: "4xx", c: "yellow", t: "your request's problem" },
  { f: "5xx", c: "red", t: "the server's problem" },
];

export function HttpVisual() {
  const [i, setI] = useState(0);
  const s = SCENARIOS[i];
  const tone = !s.status ? "bad" : s.family === "2xx" ? "good" : s.family === "5xx" || s.family === "4xx" ? "bad" : "info";

  return (
    <div className="viz viz-http">
      <VizHead title="a web conversation" how={<>Pick what you want to ask the server for. Watch the request (left) and the reply (right) change.</>} />

      <div className="scenarios">
        {SCENARIOS.map((x, j) => (
          <button key={x.ask} className={`scenario ${j === i ? "on" : ""}`} onClick={() => setI(j)} aria-pressed={j === i}>{x.ask}</button>
        ))}
      </div>

      <div className="envelopes" key={i}>
        <div className="env req">
          <div className="env-flap" />
          <div className="mono env-h">REQUEST</div>
          <div className="mono">
            <Tip tip={s.method === "GET" ? "GET = “please give me this”. It only reads; it doesn't change anything." : "POST = “here's some data, please do something with it”."}><b>{s.method}</b></Tip>{" "}
            <Tip tip="The path: which thing on the server you want.">{s.path}</Tip>
          </div>
          <div className="mono faint"><Tip tip="Headers are labels on the envelope. Host says which website this is for.">Host</Tip>: api.example.com</div>
          {s.body && <div className="mono faint"><Tip tip="Content-Type says what kind of data is inside — here, JSON.">Content-Type</Tip>: application/json</div>}
          {s.body && <div className="mono env-body"><Tip tip="The body: the actual data you're sending. GET requests usually have none.">{s.body}</Tip></div>}
        </div>
        <div className={`env-arrow ${s.status ? "" : "dead"}`} aria-hidden><span>→</span><span>{s.status ? "←" : "✕"}</span></div>
        {s.status ? (
          <div className={`env res fam-${s.family}`}>
            <div className="mono env-h">RESPONSE</div>
            <div className="mono">
              <Tip tip="The status code: a 3-digit number. The first digit tells you what kind of answer it is.">
                <b className="status">{s.status}</b>
              </Tip>{" "}
              {s.text}
            </div>
            {s.extra && <div className="mono faint">{s.extra}</div>}
            {s.resBody ? <div className="mono env-body">{s.resBody}</div> : null}
          </div>
        ) : (
          <div className="env res none">
            <div className="mono env-h">RESPONSE</div>
            <div className="mono none-txt">📭 no reply</div>
            <div className="mono faint">curl: (7) Connection refused</div>
          </div>
        )}
      </div>

      <div className="families" aria-label="Status code families">
        {FAMILIES.map((x) => (
          <span key={x.f} className={`fam tag ${x.c} ${s.family === x.f ? "sel" : "dim"}`}>{x.f} · {x.t}</span>
        ))}
      </div>

      <Narrator k={i} tone={tone}>{s.story}</Narrator>
    </div>
  );
}
