"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const DOC = `## Canteen coupons
Coupons are sold at the counter. Unused coupons can be refunded within 7 days if you show your ID card.

## Opening hours
The canteen opens at 7:30 AM and closes at 9 PM. On exam days it stays open until 11 PM.

## Feedback
Write to the mess committee. Complaints about food quality are reviewed every Friday.`;
const ANSWER = "Unused coupons can be refunded within 7 days if you show your ID card.";
const A0 = DOC.indexOf(ANSWER), A1 = A0 + ANSWER.length;

type Range = [number, number];
function fixed(size: number, overlap: boolean): Range[] {
  const step = overlap ? Math.round(size * 0.7) : size;
  const out: Range[] = [];
  for (let s = 0; s < DOC.length; s += step) { out.push([s, Math.min(DOC.length, s + size)]); if (s + size >= DOC.length) break; }
  return out;
}
function bySentence(): Range[] {
  const out: Range[] = []; let s = 0;
  const re = /[.!?](\s|$)|\n\n/g; let m: RegExpExecArray | null;
  while ((m = re.exec(DOC))) { const e = m.index + m[0].length; if (DOC.slice(s, e).trim()) out.push([s, e]); s = e; }
  if (s < DOC.length) out.push([s, DOC.length]);
  return out;
}
function byHeading(): Range[] {
  const idx = [...DOC.matchAll(/^## /gm)].map((m) => m.index!);
  return idx.map((s, i) => [s, idx[i + 1] ?? DOC.length] as Range);
}

export function ChunkerVisual() {
  const [mode, setMode] = useState<"fixed" | "sentence" | "heading">("fixed");
  const [size, setSize] = useState(80);
  const [overlap, setOverlap] = useState(false);
  const chunks = mode === "fixed" ? fixed(size, overlap) : mode === "sentence" ? bySentence() : byHeading();
  const holder = chunks.findIndex(([a, b]) => a <= A0 && b >= A1);
  const intact = holder >= 0;
  const holderLen = intact ? chunks[holder][1] - chunks[holder][0] : 0;
  const hasTopic = intact && DOC.slice(chunks[holder][0], chunks[holder][1]).includes("Canteen");

  // Paint every character with the first chunk that covers it; mark overlap and the answer.
  const spans: { text: string; ck: number; ov: boolean; ans: boolean; cut: boolean }[] = [];
  const starts = new Set(chunks.slice(1).map((c) => c[0]));
  for (let i = 0; i < DOC.length; i++) {
    const cover = chunks.map((c, k) => (c[0] <= i && i < c[1] ? k : -1)).filter((k) => k >= 0);
    const ck = cover[0] ?? 0, ov = cover.length > 1, ans = i >= A0 && i < A1, cut = starts.has(i);
    const last = spans[spans.length - 1];
    if (last && last.ck === ck && last.ov === ov && last.ans === ans && !cut) last.text += DOC[i];
    else spans.push({ text: DOC[i], ck, ov, ans, cut });
  }
  const say = !intact
    ? "The refund rule is cut in two (see the dashed line). Each half alone matches the question poorly, and the model may only get half the rule."
    : mode === "fixed" && size >= 200
      ? "The rule is intact, but this chunk also carries unrelated text. Its meaning gets blurry and it wastes prompt space."
      : mode === "sentence" && !hasTopic
        ? "One sentence per chunk: the rule is whole, but the chunk never mentions “canteen”, so a question about canteen coupons may match it less well. Keeping the heading helps."
        : mode === "heading"
          ? "One section per chunk: the rule is whole and travels with its heading “Canteen coupons”. For a well-structured document, this is a great choice."
          : "The rule fits in one chunk. Try a different size, or turn overlap off, to see how easily it breaks.";
  return (
    <div className="viz">
      <VizHead
        title="cut a document into chunks"
        how={<>The question will be “How do I get a refund on canteen coupons?”. The{" "}
          <span className="vx-claim off" style={{ outline: "2px solid var(--ink)" }}>outlined sentence</span> holds the answer. Try strategies and see if it survives the cut.</>}
      />
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">strategy</span>
          <Pick value={mode} set={setMode} options={[{ id: "fixed", label: "fixed size" }, { id: "sentence", label: "by sentence" }, { id: "heading", label: "by heading" }]} />
        </div>
        <div className={`vx-box ${mode === "fixed" ? "" : "vx-dim"}`} style={{ opacity: mode === "fixed" ? 1 : 0.45 }}>
          <span className="vx-h">chunk size: {size} characters</span>
          <input type="range" min={40} max={260} step={10} value={size} disabled={mode !== "fixed"} onChange={(e) => setSize(+e.target.value)} aria-label="Chunk size in characters" />
          <Toggle on={overlap} set={(v) => mode === "fixed" && setOverlap(v)}><Tip tip="Each chunk repeats the last 30% of the one before, so text near a cut appears whole in at least one chunk.">30% overlap</Tip></Toggle>
        </div>
      </div>
      <div className="vx-text" aria-label="The document, coloured by chunk">
        {spans.map((s, i) => (
          <span key={i}>{s.cut && <span className="cut" aria-hidden />}<span className={`ck ck${s.ck % 4} ${s.ov ? "ov" : ""} ${s.ans ? "ans" : ""}`}>{s.text}</span></span>
        ))}
      </div>
      <div className="vx-row">
        <span className="vx-pill">{chunks.length} chunks</span>
        <span className={`vx-pill ${intact ? "good" : "bad"}`}>{intact ? `answer intact in chunk ${holder + 1} (${holderLen} chars)` : "answer split across chunks"}</span>
        {mode === "fixed" && overlap && <span className="faint mono" style={{ fontSize: ".7rem" }}>▨ = overlapping text</span>}
      </div>
      <Narrator k={`${mode}${size}${overlap}`} tone={!intact ? "bad" : mode === "heading" ? "good" : "info"}>{say}</Narrator>
    </div>
  );
}
