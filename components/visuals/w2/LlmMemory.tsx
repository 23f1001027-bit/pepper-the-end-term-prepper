"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const SIZES = [1, 3, 8, 14, 70];
const BITS = [16, 8, 4];
const CTX = [4, 32];
const RAMS = [8, 16, 32];

export function LlmMemoryVisual() {
  const [size, setSize] = useState(8);
  const [bits, setBits] = useState(16);
  const [ctx, setCtx] = useState(4);
  const [ram, setRam] = useState(16);
  const weights = size * (bits / 8) * 1.08;
  const kv = 0.125 * ctx * Math.sqrt(size / 8);
  const total = weights + kv;
  const verdict = total <= ram * 0.7 ? "good" : total <= ram * 0.95 ? "warn" : "bad";
  const scale = Math.max(ram, total) * 1.05;
  const say =
    verdict === "good"
      ? `About ${total.toFixed(1)} GB, comfortably under ${ram} GB, leaving room for your browser and the OS. Expect it to run smoothly.`
      : verdict === "warn"
        ? `About ${total.toFixed(1)} GB of ${ram} GB. It may load, but everything else will crawl. Try a smaller model or fewer bits.`
        : `About ${total.toFixed(1)} GB: more than your ${ram} GB. It won't load, or will be painfully slow while swapping to disk. ${bits > 4 ? "Try 4-bit quantization first." : "Pick a smaller model."}`;
  const btn = (on: boolean) => `scenario mono ${on ? "on" : ""}`;
  return (
    <div className="viz">
      <VizHead
        title="will this model fit on my laptop?"
        how={<>Change the model size,{" "}
          <Tip tip="How many bits store each of the model's numbers. Fewer bits = smaller and slightly less accurate.">quantization</Tip>, context length and your RAM. (Rough numbers, for intuition.)</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">model size</span><div className="scenarios">{SIZES.map((s) => <button key={s} className={btn(size === s)} onClick={() => setSize(s)} aria-pressed={size === s}>{s}B</button>)}</div></div>
        <div className="vx-box"><span className="vx-h">bits per number</span><div className="scenarios">{BITS.map((b) => <button key={b} className={btn(bits === b)} onClick={() => setBits(b)} aria-pressed={bits === b}>{b}-bit</button>)}</div></div>
        <div className="vx-box"><span className="vx-h"><Tip tip="How much text the model can keep in mind at once. More context = a bigger KV cache.">context</Tip></span><div className="scenarios">{CTX.map((c) => <button key={c} className={btn(ctx === c)} onClick={() => setCtx(c)} aria-pressed={ctx === c}>{c}k tokens</button>)}</div></div>
        <div className="vx-box"><span className="vx-h">your RAM</span><div className="scenarios">{RAMS.map((r) => <button key={r} className={btn(ram === r)} onClick={() => setRam(r)} aria-pressed={ram === r}>{r} GB</button>)}</div></div>
      </div>
      <div className={`vx-box ${verdict}`}>
        <span className="vx-h">memory needed ≈ {total.toFixed(1)} GB <span className={`vx-pill ${verdict}`}>{verdict === "good" ? "fits" : verdict === "warn" ? "tight" : "too big"}</span></span>
        <div className="vx-meter" role="img" aria-label={`Weights ${weights.toFixed(1)} GB plus cache ${kv.toFixed(1)} GB, against ${ram} GB of RAM`} style={{ display: "flex" }}>
          <i style={{ width: `${(weights / scale) * 100}%`, ["--c" as string]: "var(--blue)" }} />
          <i style={{ width: `${(kv / scale) * 100}%`, ["--c" as string]: "var(--pink)" }} />
          <b style={{ left: `${(ram / scale) * 100}%` }} />
        </div>
        <span className="faint mono" style={{ fontSize: ".7rem" }}>
          <span style={{ color: "var(--blue)" }}>■</span> weights {weights.toFixed(1)} GB ({size}B × {bits / 8} bytes) · <span style={{ color: "var(--pink)" }}>■</span> <Tip tip="Memory for the conversation so far. It grows with context length.">KV cache</Tip> {kv.toFixed(1)} GB · ▏= your {ram} GB
        </span>
      </div>
      <Narrator k={`${size}${bits}${ctx}${ram}`} tone={verdict === "bad" ? "bad" : verdict === "good" ? "good" : "info"}>{say}</Narrator>
    </div>
  );
}
