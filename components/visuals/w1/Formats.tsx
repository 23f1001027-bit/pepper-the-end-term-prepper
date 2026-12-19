"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Bug = "trailing" | "single" | "comment" | "missing" | "unquoted";
const BUGS: { id: Bug; label: string; fix: string }[] = [
  { id: "missing", label: "forget a comma", fix: "Every item needs a comma after it, except the last one." },
  { id: "trailing", label: "comma after the last item", fix: "JSON doesn't allow a comma after the final item. Delete it." },
  { id: "single", label: "single quotes", fix: "JSON only accepts double quotes \" \" around text and keys." },
  { id: "unquoted", label: "key without quotes", fix: "Keys must be in double quotes: \"city\", not city." },
  { id: "comment", label: "add a comment", fix: "JSON has no comments at all. Remove it (or use YAML/TOML for commented settings)." },
];

function build(b: Set<Bug>) {
  const q = (s: string) => (b.has("single") ? `'${s}'` : `"${s}"`);
  const lines = [
    "{",
    `  ${q("name")}: ${q("Asha")}${b.has("missing") ? "" : ","}`,
    `  ${b.has("unquoted") ? "city" : q("city")}: ${q("Chennai")},`,
    `  ${q("pin")}: ${q("600113")}${b.has("trailing") ? "," : ""}${b.has("comment") ? "  // home" : ""}`,
    "}",
  ];
  return lines.join("\n");
}

export function FormatsVisual() {
  const [bugs, setBugs] = useState<Set<Bug>>(new Set(["trailing"]));
  const [last, setLast] = useState<Bug | null>("trailing");
  const text = build(bugs);
  let err: string | null = null;
  try { JSON.parse(text); } catch (e) { err = (e as Error).message; }
  const toggle = (id: Bug) => {
    setBugs((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
    setLast(id);
  };
  // The mistake a validator would hit first, in reading order.
  const ORDER: Bug[] = ["single", "missing", "unquoted", "trailing", "comment"];
  const firstId = ORDER.find((id) => bugs.has(id));
  const first = BUGS.find((x) => x.id === firstId);

  return (
    <div className="viz viz-formats">
      <VizHead
        title="the JSON doctor"
        how={<>This JSON has one mistake. Switch mistakes on and off below and watch whether it loads. Can you get it to ✓?</>}
      />
      <div className="bug-btns">
        {BUGS.map((x) => (
          <button key={x.id} className={`scenario ${bugs.has(x.id) ? "on bad" : ""}`} onClick={() => toggle(x.id)} aria-pressed={bugs.has(x.id)}>
            {bugs.has(x.id) ? "✗ " : ""}{x.label}
          </button>
        ))}
      </div>
      <div className="json-doc">
        <pre className="json-text">{text}</pre>
        <div className={`json-verdict mono ${err ? "bad" : "ok"}`}>
          <Tip tip="This is the browser's real JSON.parse running on the text — the same check Python's json.load does.">validator</Tip>:{" "}
          {err ? <>✗ {err}</> : "✓ valid JSON — it loads"}
        </div>
      </div>
      <Narrator k={`${[...bugs].join(",")}-${last}`} tone={err ? "bad" : "good"}>
        {err
          ? <>Still broken. {first?.fix} {bugs.size > 1 && <>There {bugs.size - 1 === 1 ? "is" : "are"} {bugs.size - 1} more after that — real validators only report the <b>first</b> error, so fix one, check again, repeat.</>}</>
          : <>Loads fine. Notice <code>&quot;600113&quot;</code> is in quotes: a PIN code is a label, not an amount, so it stays text and keeps its digits exactly.</>}
      </Narrator>
      <Base64Box />
    </div>
  );
}

function b64(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}
function unb64(s: string) {
  try {
    const bin = atob(s);
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch { return "(not valid Base64)"; }
}

function Base64Box() {
  const [text, setText] = useState("my-secret-password");
  const enc = b64(text);
  return (
    <div className="b64">
      <VizHead title="Base64 is a disguise, not a lock" how={<>Type anything. It gets Base64-encoded, then decoded straight back — no key needed.</>} />
      <input className="input mono" value={text} onChange={(e) => setText(e.target.value)} maxLength={60} aria-label="Text to encode" />
      <div className="b64-rows mono">
        <div><span className="faint">encoded →</span> <b>{enc}</b></div>
        <div><span className="faint">anyone decodes →</span> <b>{unb64(enc)}</b></div>
      </div>
      <Narrator k="b64" tone="info" label="Why it matters">
        Base64 only turns data into safe letters so it can travel inside text (like an image inside JSON). Anyone can reverse it with <code>base64 -d</code>. To protect a secret, don't send it at all — or use real encryption.
      </Narrator>
    </div>
  );
}
