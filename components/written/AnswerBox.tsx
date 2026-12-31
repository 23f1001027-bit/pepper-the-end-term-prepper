"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { wordsIn } from "@/lib/feedback";
import { TypeBox } from "../endterm/TypeBox";

const MAX = 5000; // characters: far more than 400 words need
const HOLD_MS = 700;

/** The answer box, with a word count. It hands the text over when typing pauses; `flush` hands it over right now. */
export function AnswerBox({ initial, words, onSave, flush }: { initial: string; words: number; onSave: (t: string) => void; flush: RefObject<() => string> }) {
  const [text, setText] = useState(initial);
  const now = useRef(initial), saved = useRef(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const save = useRef(onSave);
  save.current = onSave;
  const push = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (now.current !== saved.current) { saved.current = now.current; save.current(now.current); }
    return now.current;
  };
  flush.current = push;
  useEffect(() => {
    // Capture: hand the text over before the page sends what it has.
    const hide = () => { if (document.visibilityState === "hidden") push(); };
    document.addEventListener("visibilitychange", hide, true);
    window.addEventListener("pagehide", push, true);
    return () => { push(); document.removeEventListener("visibilitychange", hide, true); window.removeEventListener("pagehide", push, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const n = wordsIn(text), over = n > words;
  return (
    <div className="wr-box">
      <TypeBox
        className="wr-input" value={text} max={MAX} label="Your answer" placeholder="Type your answer here…"
        onBlur={push}
        onChange={(v) => { now.current = v; setText(v); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(push, HOLD_MS); }}
      />
      <p className={`wr-count ${over ? "over" : ""}`} aria-live={over ? "polite" : "off"}><b>{n}</b> / {words} words{over && ` · ${n - words} too many`}</p>
    </div>
  );
}
