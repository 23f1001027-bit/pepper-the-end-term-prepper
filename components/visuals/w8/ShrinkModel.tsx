"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

// 16 made-up weights between −1 and 1. The rounding and the error below are worked out for real.
const W = [0.82, -0.41, 0.13, -0.95, 0.37, 0.64, -0.22, 0.05, -0.58, 0.91, -0.09, 0.29, -0.73, 0.48, -0.33, 0.71];
type Bits = 32 | 8 | 4 | 2 | 1;
const BITS: { id: Bits; label: string }[] = [32, 8, 4, 2, 1].map((b) => ({ id: b as Bits, label: `${b} bit${b === 1 ? "" : "s"}` }));
const MAX = 0.95;
function squash(w: number, b: Bits) {
  if (b === 32) return w;
  if (b === 1) return w < 0 ? -0.5 : 0.5;
  const top = 2 ** (b - 1) - 1;
  return (Math.round((w / MAX) * top) / top) * MAX;
}
const bar = (v: number, c: string) => (
  <span style={{ position: "relative", display: "block", height: 56, flex: 1, minWidth: 0 }}>
    <i style={{ position: "absolute", left: "8%", right: "8%", background: c, borderRadius: 2, transition: "all .3s", height: `${Math.max(3, Math.abs(v) * 50)}%`, ...(v >= 0 ? { bottom: "50%" } : { top: "50%" }) }} />
  </span>
);

export function ShrinkModelVisual() {
  const [b, setB] = useState<Bits>(32);
  const q = W.map((w) => squash(w, b));
  const err = q.reduce((s, x, i) => s + Math.abs(x - W[i]), 0) / W.length;
  const levels = b === 32 ? "billions of" : b === 1 ? "2" : String(2 ** b - 1);
  const size = (1_000_000 * b) / 8;
  return (
    <div className="viz">
      <VizHead
        title="squeeze the numbers"
        how={<>A model is a pile of numbers called{" "}
          <Tip tip="The numbers a model learns in training. Everything it knows is stored in them.">weights</Tip>. Here are 16. Store each one in fewer bits and compare. This is called <b>quantisation</b>.</>}
      />
      <Pick mono value={b} set={setB} options={BITS} />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">original weights</span><div style={{ display: "flex" }} aria-hidden>{W.map((w, i) => <span key={i} style={{ flex: 1, minWidth: 0, display: "flex" }}>{bar(w, "var(--blue)")}</span>)}</div></div>
        <div className="vx-box"><span className="vx-h">stored with {b} bit{b === 1 ? "" : "s"} · {levels} possible values</span><div style={{ display: "flex" }} aria-hidden>{q.map((w, i) => <span key={i} style={{ flex: 1, minWidth: 0, display: "flex" }}>{bar(w, "var(--orange)")}</span>)}</div></div>
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">a model with 1 million weights</span><span className="vx-big">{size >= 1e6 ? `${size / 1e6} MB` : `${size / 1e3} KB`}</span><small className="faint">{b === 32 ? "the starting size" : `${32 / b}× smaller`}</small></div>
        <div className="vx-box"><span className="vx-h">average rounding error</span><span className="vx-big">{err < 0.0005 ? "0" : err.toFixed(3)}</span>
          <div className="vx-meter" style={{ ["--c" as string]: "var(--red)" }}><i style={{ width: `${Math.min(100, err * 300)}%` }} /></div></div>
      </div>
      <Narrator k={b} tone={b === 1 ? "bad" : b === 32 ? "info" : "good"}>
        {b === 32 ? "Full detail: 4 bytes for every single number. Does the model really need that much?"
          : b === 8 ? "Four times smaller, and you can hardly see a difference."
          : b === 4 ? "Eight times smaller. The bars are a little rougher, but the shape is still there."
          : b === 2 ? "Sixteen times smaller, with only three values left: down, zero or up. Many small weights became zero."
          : "Each weight now only says plus or minus. Tiny, but a lot of detail is gone. The only way to know if it still works is to test it."}
      </Narrator>
    </div>
  );
}
