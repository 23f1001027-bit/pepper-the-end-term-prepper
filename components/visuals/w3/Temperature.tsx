"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const WORDS = [
  { w: "mat", logit: 4.0 },
  { w: "sofa", logit: 3.3 },
  { w: "floor", logit: 3.0 },
  { w: "roof", logit: 1.8 },
  { w: "keyboard", logit: 1.2 },
  { w: "moon", logit: -0.5 },
];
const TEMPS = [0, 0.3, 0.7, 1, 1.5, 2];

function probs(t: number) {
  if (t === 0) return WORDS.map((_, i) => (i === 0 ? 1 : 0));
  const e = WORDS.map((x) => Math.exp(x.logit / t));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}
// Small seeded random so samples are stable between renders.
function rng(seed: number) { let x = seed; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; }

export function TemperatureVisual() {
  const [ti, setTi] = useState(3);
  const [seed, setSeed] = useState(7);
  const t = TEMPS[ti];
  const p = probs(t);
  const samples = (() => {
    const r = rng(seed * 97 + ti);
    return Array.from({ length: 8 }, () => {
      let u = r(); let i = 0;
      while (i < p.length - 1 && u > p[i]) { u -= p[i]; i++; }
      return WORDS[i].w;
    });
  })();
  const distinct = new Set(samples).size;
  return (
    <div className="viz">
      <VizHead
        title="temperature: how adventurous is the next word?"
        how={<>The model scores possible next words for “The cat sat on the …”. Slide the{" "}
          <Tip tip="Temperature divides the scores before they become probabilities. Low = the top word dominates; high = probabilities even out.">temperature</Tip> and sample 8 completions.</>}
      />
      <label className="vx-row" style={{ gap: 10 }}>
        <span className="vx-h">temperature</span>
        <input type="range" min={0} max={TEMPS.length - 1} step={1} value={ti} onChange={(e) => setTi(+e.target.value)} aria-valuetext={String(t)} style={{ flex: 1, minWidth: 140 }} />
        <span className="vx-big">{t}</span>
      </label>
      <div className="vx-box">
        <span className="vx-h">chance of each next word</span>
        {WORDS.map((x, i) => (
          <div key={x.w} style={{ display: "grid", gridTemplateColumns: "76px 1fr 46px", gap: 8, alignItems: "center", fontSize: ".8rem" }}>
            <span className="mono">{x.w}</span>
            <div className="vx-meter"><i style={{ width: `${p[i] * 100}%`, ["--c" as string]: i === 0 ? "var(--green)" : "var(--blue)" }} /></div>
            <span className="mono faint">{(p[i] * 100).toFixed(p[i] < 0.01 && p[i] > 0 ? 1 : 0)}%</span>
          </div>
        ))}
      </div>
      <div className="vx-box">
        <span className="vx-h">8 samples <button type="button" className="btn sm ghost" style={{ marginLeft: 8 }} onClick={() => setSeed((s) => s + 1)}>↻ sample again</button></span>
        <div className="vx-row">{samples.map((w, i) => <span key={i} className={`vx-pill ${w === "mat" ? "good" : w === "moon" || w === "keyboard" ? "warn" : ""}`}>{w}</span>)}</div>
      </div>
      <Narrator k={`${ti}${seed}`} tone={t === 0 ? "good" : t >= 1.5 ? "bad" : "info"}>
        {t === 0
          ? "Temperature 0 always picks the top word: the same answer every time. Good for extraction and grading."
          : t < 1
            ? `Mostly the likely words, with a little variety (${distinct} different word${distinct > 1 ? "s" : ""} in 8 samples).`
            : t === 1
              ? "The model's own probabilities, unchanged. Some variety, sensible words."
              : `Very flat probabilities: odd words like “moon” sneak in (${distinct} different words in 8 samples). Creative, but less reliable.`}
      </Narrator>
    </div>
  );
}
