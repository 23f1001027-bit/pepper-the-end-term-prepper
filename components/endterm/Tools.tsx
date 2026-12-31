"use client";
import { useState } from "react";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";
import { TypeBox } from "./TypeBox";

/** Scratch space for working things out. Never marked. */
export function RoughSheet({ slug, onClose }: { slug: string; onClose: () => void }) {
  const { progress, setProgress } = usePepper();
  const [text, setText] = useState<string>(progress[K.etRough(slug)]?.value?.text ?? "");
  return (
    <section className="xm-tool" aria-label="Rough sheet">
      <div className="xm-tool-head">
        <strong>Rough sheet</strong><span className="faint">just for you, never marked</span>
        <button type="button" className="iconbtn sm" onClick={onClose} aria-label="Close the rough sheet">✕</button>
      </div>
      <TypeBox className="xm-rough" value={text} max={4000} label="Rough work" placeholder="Work it out here…" onChange={(v) => { setText(v); setProgress(K.etRough(slug), { text: v }); }} />
    </section>
  );
}

/** + − × ÷ ( ) and nothing else. Returns null for anything that isn't a complete sum. */
export function calc(src: string): number | null {
  const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  let i = 0;
  const atom = (): number => {
    if (s[i] === "-") { i++; return -atom(); }
    if (s[i] === "(") { i++; const v = sum(); if (s[i++] !== ")") throw 0; return v; }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (!m) throw 0;
    i += m[0].length;
    return Number(m[0]);
  };
  const product = (): number => { let v = atom(); while (s[i] === "*" || s[i] === "/") v = s[i++] === "*" ? v * atom() : v / atom(); return v; };
  const sum = (): number => { let v = product(); while (s[i] === "+" || s[i] === "-") v = s[i++] === "+" ? v + product() : v - product(); return v; };
  try {
    const v = sum();
    return i === s.length && Number.isFinite(v) ? Number(v.toPrecision(12)) : null;
  } catch { return null; }
}

const KEYS = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+", "(", ")", "⌫", "C"];
export function Calculator({ onClose }: { onClose: () => void }) {
  const [s, setS] = useState("");
  const [err, setErr] = useState(false);
  const press = (k: string) => {
    setErr(false);
    if (k === "C") return setS("");
    if (k === "⌫") return setS((x) => x.slice(0, -1));
    if (k === "=") { const v = calc(s); if (v === null) setErr(!!s); else setS(String(v).replace("-", "−")); return; }
    setS((x) => (x + k).slice(0, 40));
  };
  return (
    <section className="xm-tool xm-calc" aria-label="Calculator">
      <div className="xm-tool-head">
        <strong>Calculator</strong>
        <button type="button" className="iconbtn sm" onClick={onClose} aria-label="Close the calculator">✕</button>
      </div>
      <output className="xm-calc-out mono" aria-live="polite">{s || "0"}{err && <small>can’t work that out</small>}</output>
      <div className="xm-calc-keys">
        {KEYS.map((k) => <button key={k} type="button" className={k === "=" ? "eq" : undefined} onClick={() => press(k)} aria-label={{ "⌫": "Delete", C: "Clear" }[k]}>{k}</button>)}
      </div>
    </section>
  );
}
