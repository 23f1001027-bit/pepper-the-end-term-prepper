"use client";
import { useCallback, useEffect, useState, type RefObject } from "react";

const LS = "pepper-bk";
const SEEN = "pepper-bk-seen";
const EVT = "pepper:bk";

/** Broken Keyboard Mode preference — stored only in this browser. */
export function useBrokenKeyboard() {
  const [on, setOn] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  useEffect(() => {
    setOn(localStorage.getItem(LS) === "1");
    const h = (e: Event) => setOn((e as CustomEvent).detail);
    window.addEventListener(EVT, h);
    return () => window.removeEventListener(EVT, h);
  }, []);
  const set = useCallback((v: boolean) => {
    localStorage.setItem(LS, v ? "1" : "0");
    setOn(v);
    window.dispatchEvent(new CustomEvent(EVT, { detail: v }));
    if (v && localStorage.getItem(SEEN) !== "1") {
      localStorage.setItem(SEEN, "1");
      setShowWhy(true);
    }
  }, []);
  return { on, set, showWhy, setShowWhy };
}

export function BKToggle({ compact = false }: { compact?: boolean }) {
  const { on, set, showWhy, setShowWhy } = useBrokenKeyboard();
  return (
    <div className={`bk-toggle ${on ? "on" : ""} ${compact ? "compact" : ""}`}>
      <label className="switch">
        <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
        <span className="switch-ui" aria-hidden />
        <span className="bk-label">
          <strong>⌨︎✕ Broken keyboard mode</strong>
          {!compact && <span className="faint"> — answer written & numeric questions with an on-screen keyboard only</span>}
        </span>
      </label>
      <button type="button" className="iconbtn sm" onClick={() => setShowWhy(true)} aria-label="Why does this mode exist?" title="Why?">?</button>
      {showWhy && <BKWhy onClose={() => setShowWhy(false)} />}
    </div>
  );
}

export function BKWhy({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal bk-modal" role="dialog" aria-modal="true" aria-labelledby="bk-title" onClick={(e) => e.stopPropagation()}>
        <span className="tape tr" />
        <div className="bk-modal-art" aria-hidden>
          <span>Q</span><span className="dead">W</span><span>E</span><span className="dead">R</span><span>T</span><span className="dead">Y</span>
        </div>
        <h2 id="bk-title" className="display">Why “broken keyboard mode”?</h2>
        <p>
          In the <strong>previous end-term</strong>, a lot of students lost time on the essay-type questions — not because they didn’t know
          the answer, but because the exam-centre keyboards were <strong>bad or flat-out broken</strong>. Many had to fall back on the
          clunky <strong>on-screen keyboard</strong>, clicking out every letter with a mouse.
        </p>
        <p>
          This mode lets you rehearse that worst case. With it on, written and numeric answers can <strong>only</strong> be entered by
          clicking the on-screen keyboard and number pad — your real keyboard, paste and autocorrect won’t work in those boxes.
        </p>
        <ul className="bk-tips">
          <li><strong>Plan before you type.</strong> Jot the 3–4 points you’ll make, then write short, dense sentences.</li>
          <li><strong>Keywords beat prose.</strong> Graders look for the right idea (e.g. “CORS”, “0.0.0.0”, “exit code”) — not long paragraphs.</li>
          <li><strong>Budget your time.</strong> On-screen typing is ~3–5× slower. Practise until a 2-mark answer takes you under 4 minutes.</li>
          <li><strong>Hit a broken key on the day?</strong> Tell the invigilator immediately and ask for a replacement or a different seat — don’t silently suffer.</li>
        </ul>
        <p className="faint" style={{ fontSize: ".85rem" }}>Saved only in this browser. Answers typed this way earn the “Unbroken” achievement.</p>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn yellow" onClick={onClose} autoFocus>Got it</button>
        </div>
      </div>
    </div>
  );
}

type Target = RefObject<HTMLTextAreaElement | HTMLInputElement | null>;

function insertAt(el: HTMLTextAreaElement | HTMLInputElement, value: string, text: string, onChange: (v: string) => void) {
  const s = el.selectionStart ?? value.length;
  const e = el.selectionEnd ?? value.length;
  const next = value.slice(0, s) + text + value.slice(e);
  onChange(next);
  requestAnimationFrame(() => {
    el.focus();
    el.setSelectionRange(s + text.length, s + text.length);
  });
}

function backspace(el: HTMLTextAreaElement | HTMLInputElement, value: string, onChange: (v: string) => void) {
  const s = el.selectionStart ?? value.length;
  const e = el.selectionEnd ?? value.length;
  if (s === e && s === 0) return;
  const from = s === e ? s - 1 : s;
  onChange(value.slice(0, from) + value.slice(e));
  requestAnimationFrame(() => {
    el.focus();
    el.setSelectionRange(from, from);
  });
}

function move(el: HTMLTextAreaElement | HTMLInputElement, d: number, len: number) {
  const s = Math.max(0, Math.min(len, (el.selectionStart ?? len) + d));
  el.focus();
  el.setSelectionRange(s, s);
}

const ROWS_LOWER = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
];
const SHIFTED: Record<string, string> = {
  "`": "~", "1": "!", "2": "@", "3": "#", "4": "$", "5": "%", "6": "^", "7": "&", "8": "*", "9": "(", "0": ")", "-": "_", "=": "+",
  "[": "{", "]": "}", "\\": "|", ";": ":", "'": '"', ",": "<", ".": ">", "/": "?",
};

/** Mouse-only QWERTY keyboard + numpad, the way exam-centre on-screen keyboards work. */
export function OnScreenKeyboard({ target, value, onChange, numericOnly = false }: { target: Target; value: string; onChange: (v: string) => void; numericOnly?: boolean }) {
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false);
  const press = (k: string) => {
    const el = target.current;
    if (!el) return;
    let ch = k;
    if (/^[a-z]$/.test(k)) ch = shift !== caps ? k.toUpperCase() : k;
    else if (shift && SHIFTED[k]) ch = SHIFTED[k];
    insertAt(el, value, ch, onChange);
    if (shift) setShift(false);
  };
  const keep = (e: React.MouseEvent) => e.preventDefault(); // don't steal focus / caret from the box
  const el = target.current;

  const numpad = (
    <div className="osk-numpad" aria-label="On-screen number pad">
      {["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "-"].map((k) => (
        <button key={k} type="button" className="osk-key" onMouseDown={keep} onClick={() => el && insertAt(el, value, k, onChange)}>{k}</button>
      ))}
      <button type="button" className="osk-key wide" onMouseDown={keep} onClick={() => el && backspace(el, value, onChange)} aria-label="Backspace">⌫</button>
      <button type="button" className="osk-key" onMouseDown={keep} onClick={() => el && move(el, -1, value.length)} aria-label="Cursor left">←</button>
      <button type="button" className="osk-key" onMouseDown={keep} onClick={() => el && move(el, 1, value.length)} aria-label="Cursor right">→</button>
      <button type="button" className="osk-key wide" onMouseDown={keep} onClick={() => onChange("")}>Clear</button>
    </div>
  );

  return (
    <div className={`osk ${numericOnly ? "numeric" : ""}`} role="group" aria-label="On-screen keyboard">
      <div className="osk-bar">
        <span className="pixel">ON-SCREEN {numericOnly ? "NUMPAD" : "KEYBOARD"}</span>
        <span className="faint mono">mouse/touch only · physical keys disabled</span>
      </div>
      <div className="osk-body">
        {!numericOnly && (
          <div className="osk-main">
            {ROWS_LOWER.map((row, ri) => (
              <div key={ri} className="osk-row">
                {ri === 1 && <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => el && insertAt(el, value, "  ", onChange)}>Tab</button>}
                {ri === 2 && <button type="button" className={`osk-key mod ${caps ? "lit" : ""}`} onMouseDown={keep} onClick={() => setCaps((c) => !c)}>Caps</button>}
                {ri === 3 && <button type="button" className={`osk-key mod ${shift ? "lit" : ""}`} onMouseDown={keep} onClick={() => setShift((s) => !s)}>Shift</button>}
                {row.map((k) => {
                  const label = /^[a-z]$/.test(k) ? (shift !== caps ? k.toUpperCase() : k) : shift && SHIFTED[k] ? SHIFTED[k] : k;
                  return <button key={k} type="button" className="osk-key" onMouseDown={keep} onClick={() => press(k)}>{label}</button>;
                })}
                {ri === 0 && <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => el && backspace(el, value, onChange)}>⌫ Back</button>}
                {ri === 2 && <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => el && insertAt(el, value, "\n", onChange)}>Enter ↵</button>}
                {ri === 3 && <button type="button" className={`osk-key mod ${shift ? "lit" : ""}`} onMouseDown={keep} onClick={() => setShift((s) => !s)}>Shift</button>}
              </div>
            ))}
            <div className="osk-row">
              <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => el && move(el, -1, value.length)} aria-label="Cursor left">←</button>
              <button type="button" className="osk-key space" onMouseDown={keep} onClick={() => el && insertAt(el, value, " ", onChange)}>space</button>
              <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => el && move(el, 1, value.length)} aria-label="Cursor right">→</button>
            </div>
          </div>
        )}
        {numpad}
      </div>
    </div>
  );
}

/** Props that make a text box ignore the physical keyboard and the clipboard. */
export function lockProps(on: boolean) {
  if (!on) return {};
  const block = (e: React.SyntheticEvent) => e.preventDefault();
  return {
    readOnly: true,
    inputMode: "none" as const,
    onPaste: block,
    onDrop: block,
    onCut: block,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!["Tab", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) e.preventDefault();
    },
    "data-bk": "on",
  };
}
