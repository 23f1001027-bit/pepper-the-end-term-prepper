"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";
import { useSha } from "../w8/sha";

/* ───────── Encode, hash, sign ───────── */
export function EncodeHashSignVisual() {
  const [how, setHow] = useState<"b64" | "hash" | "sign">("b64");
  const [edit, setEdit] = useState(false);
  const [key, setKey] = useState(true);
  const msg = edit ? "pay Asha 90" : "pay Asha 50";
  const plain = useSha(msg), signed = useSha(`${key ? "my-secret" : "a-guess"}|${msg}`);
  const out = how === "b64" ? btoa(msg) : how === "hash" ? `${plain.slice(0, 32)}…` : `${signed.slice(0, 32)}…`;
  const Row = ({ q, yes }: { q: string; yes: boolean }) => <div className={`vx-check ${yes ? "ok" : "no"}`}><span className="mk">{yes ? "✓" : "✗"}</span><span>{q}</span></div>;
  return (
    <div className="viz">
      <VizHead title="three kinds of scrambled" how={<>They all look like nonsense, but they do different jobs. Pick one, then change a digit in the message.</>} />
      <Pick value={how} set={setHow} options={[{ id: "b64", label: "Base64" }, { id: "hash", label: "SHA-256 hash" }, { id: "sign", label: "Signature" }]} />
      <div className="vx-box"><span className="vx-h">message</span><b className="mono">{msg}</b></div>
      <div className="vx-box warn"><span className="vx-h">result</span><b className="mono" style={{ overflowWrap: "anywhere" }}>{out}</b></div>
      <div className="vx-row">
        <Toggle on={edit} set={setEdit}>change 50 to 90</Toggle>
        {how === "sign" && <span className="vx-row"><Toggle on={key} set={setKey}>signed with the secret key</Toggle><Tip tip="Only the real sender has it. Real signatures use methods such as HMAC; this picture is simplified.">what’s this?</Tip></span>}
      </div>
      <div className="vx-box">
        <Row q="Anyone can turn it back into the message" yes={how === "b64"} />
        <Row q="Shows clearly that the message changed" yes={how !== "b64"} />
        <Row q="Shows who made it" yes={how === "sign"} />
      </div>
      <Narrator k={`${how}${edit}${key}`} tone={how === "sign" && !key ? "bad" : "info"}>
        {how === "b64" ? "Base64 only rewrites data in plain letters, so it can travel through places that expect text. It hides nothing."
          : how === "hash" ? (edit ? "One digit changed, and the whole fingerprint is different. But a cheat could edit the message and hash it again." : "A short fingerprint of the message. You can't turn it back, but the same message always gives the same one.")
          : key ? "Like a hash, but mixed with a secret. Nobody can make this one without the key, so it proves the message came from you, unchanged." : "Without the real key the result is different, so the fake is easy to spot."}
      </Narrator>
    </div>
  );
}

/* ───────── Exploring an unfamiliar API ───────── */
const CALLS = [
  { id: "root", call: "GET /", out: '{ "amounts_in": "paise",\n  "try": ["/students", "/bills"] }' },
  { id: "who", call: "GET /students", out: '[{ "id": "s7", "name": "Asha" },\n { "id": "s9", "name": "Ben" }]' },
  { id: "p1", call: "GET /bills", out: '{ "items": [["s7", 4500], ["s9", 2000]],\n  "next": "/bills?page=2" }' },
  { id: "p2", call: "GET /bills?page=2", out: '{ "items": [["s7", 1500]],\n  "next": null }' },
];
export function ApiExplorerVisual() {
  const [got, setGot] = useState<string[]>([]);
  const [ans, setAns] = useState(false);
  const on = (id: string) => got.includes(id);
  const total = (on("p1") ? 4500 : 0) + (on("p2") ? 1500 : 0);
  const units = on("root"), who = on("who"), pages = on("p1") && on("p2");
  const right = units && who && pages;
  const last = CALLS.find((c) => c.id === got.at(-1));
  return (
    <div className="viz">
      <VizHead title="an API you've never seen" how={<>Question: <b>how much has Asha spent?</b> Look around first, then answer. No docs, just the replies.</>} />
      <div className="vx-row">
        {CALLS.map((c) => <button key={c.id} type="button" className={`scenario mono ${on(c.id) ? "on" : ""}`} disabled={c.id === "p2" && !on("p1")} onClick={() => { setAns(false); setGot([...got.filter((x) => x !== c.id), c.id]); }}>{c.id === "p2" && !on("p1") ? "GET (next page?)" : c.call}</button>)}
      </div>
      <pre className="vx-code">{last ? `$ ${last.call}\n${last.out}` : "$ _"}</pre>
      <div className="vx-row"><button type="button" className="btn sm yellow" onClick={() => setAns(true)}>Answer now</button><button type="button" className="btn sm ghost" onClick={() => { setGot([]); setAns(false); }}>↺ Start over</button></div>
      {ans && <div className={`vx-box ${right ? "good" : "bad"}`}>
        <span className="vx-h">your answer</span><span className="vx-big">₹{units ? total / 100 : total}</span>
        {[[who, "You know which id is Asha"], [pages, "You read every page"], [units, "You know what the numbers mean"]].map(([ok, t]) => <div key={String(t)} className={`vx-check ${ok ? "ok" : "no"}`}><span className="mk">{ok ? "✓" : "✗"}</span><span>{t}</span></div>)}
      </div>}
      <Narrator k={`${got.join()}${ans}`} tone={ans ? (right ? "good" : "bad") : "info"}>
        {ans ? (right ? "₹60, and you can show how you got there." : "It looks like an answer, but something was skipped. Look at the crosses.")
          : got.at(-1) === "p1" ? "See “next”? This is only the first page. Many wrong totals come from stopping here."
          : got.at(-1) === "p2" ? "“next” is null, so that's all of it." : got.at(-1) === "root" ? "Useful: the amounts are in paise, so 4500 means ₹45." : got.at(-1) === "who" ? "Now you know that s7 is Asha." : "The front door (/) often tells you what else there is."}
      </Narrator>
    </div>
  );
}

/* ───────── Scripting a page ───────── */
const START = Array.from({ length: 24 }, (_, i) => i === 4 || i === 13);
const LINES = [
  { id: "one", code: "document.querySelector('.tile').click()" },
  { id: "all", code: "document.querySelectorAll('.tile').forEach(t => t.click())" },
  { id: "off", code: "document.querySelectorAll('.tile:not(.on)').forEach(t => t.click())" },
];
export function PageRobotVisual() {
  const [on, setOn] = useState(START);
  const [hand, setHand] = useState(0);
  const [ran, setRan] = useState("");
  const lit = on.filter(Boolean).length, done = lit === 24;
  const run = (id: string) => { setRan(id); setOn(START.map((x, i) => (id === "one" ? (i === 0 ? !x : x) : id === "all" ? !x : true))); };
  return (
    <div className="viz">
      <VizHead title="24 clicks or one line" how={<>Light up <b>every</b> tile. Two are already on, and clicking a lit tile switches it <b>off</b>. Tap them by hand, or run a line in the page&apos;s <Tip tip="A box in DevTools where you can type JavaScript that runs on the open page.">console</Tip>.</>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 5, maxWidth: 440 }}>
        {on.map((x, i) => <button key={i} type="button" aria-label={`tile ${i + 1} ${x ? "on" : "off"}`} onClick={() => { setRan(""); setHand(hand + 1); setOn(on.map((y, j) => (j === i ? !y : y))); }} style={{ aspectRatio: "1", borderRadius: 6, border: "2px solid var(--ink)", background: x ? "var(--yellow)" : "var(--paper-2)", cursor: "pointer" }} />)}
      </div>
      <div className="vx-row">{LINES.map((l) => <button key={l.id} type="button" className={`scenario mono ${ran === l.id ? "on" : ""}`} style={{ overflowWrap: "anywhere", textAlign: "left" }} onClick={() => run(l.id)}>{l.code}</button>)}</div>
      <div className="vx-row"><span className={`vx-pill ${done ? "good" : ""}`}>{lit} of 24 lit</span><span className="vx-pill">{hand} taps by hand</span><button type="button" className="btn sm ghost" onClick={() => { setOn(START); setHand(0); setRan(""); }}>↺ Start over</button></div>
      <Narrator k={`${ran}${lit}`} tone={done ? "good" : ran && ran !== "off" ? "bad" : "info"}>
        {ran === "one" ? "querySelector finds only the first match. One tile changed."
          : ran === "all" ? "Nearly. It clicked everything, including the two that were already lit, so those went dark."
          : ran === "off" ? "All 24. “:not(.on)” skips the lit ones, so running it again does no harm either."
          : done ? "Done by hand. Now imagine 2,400 tiles." : "By hand works for a few. A script is worth it when there's a lot to do, or when you'll do it again."}
      </Narrator>
    </div>
  );
}
