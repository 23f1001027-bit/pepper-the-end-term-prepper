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
          {!compact && <span className="faint"> — note boxes accept the on-screen keyboard only</span>}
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
          This mode lets you rehearse that worst case. With it on, every note box on Pepper can <strong>only</strong> be typed into by
          clicking the on-screen keyboard — your real keyboard, paste and autocorrect won’t work there. Writing your takeaways this way
          is a low-stakes way to get used to it.
        </p>
        <ul className="bk-tips">
          <li><strong>Plan before you type.</strong> Jot the 3–4 points you’ll make, then write short, dense sentences.</li>
          <li><strong>Expect it to be slow.</strong> On-screen typing is several times slower than a real keyboard — that’s normal.</li>
          <li><strong>Hit a broken key on the day?</strong> Tell the invigilator immediately and ask for a replacement or a different seat — don’t silently suffer.</li>
        </ul>
        <p className="faint" style={{ fontSize: ".85rem" }}>The setting is saved only in this browser, and switches on for every note box. Writing a note this way earns the “Broken, Not Beaten” achievement.</p>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn yellow" onClick={onClose} autoFocus>Got it</button>
        </div>
      </div>
    </div>
  );
}

export type KeyOps = {
  insert: (t: string) => void;
  backspace: () => void;
  enter: () => void;
  tab: () => void;
  left: () => void;
  right: () => void;
  clear: () => void;
};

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
export function OnScreenKeyboard({ ops, hint = "mouse/touch only · physical keys disabled · toolbar still works" }: { ops: RefObject<KeyOps | null>; hint?: string }) {
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false);
  const o = () => ops.current;
  const press = (k: string) => {
    let ch = k;
    if (/^[a-z]$/.test(k)) ch = shift !== caps ? k.toUpperCase() : k;
    else if (shift && SHIFTED[k]) ch = SHIFTED[k];
    o()?.insert(ch);
    if (shift) setShift(false);
  };
  const keep = (e: React.MouseEvent) => e.preventDefault(); // don't steal focus / caret from the box

  const numpad = (
    <div className="osk-numpad" aria-label="On-screen number pad">
      {["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "-"].map((k) => (
        <button key={k} type="button" className="osk-key" onMouseDown={keep} onClick={() => o()?.insert(k)}>{k}</button>
      ))}
      <button type="button" className="osk-key wide" onMouseDown={keep} onClick={() => o()?.backspace()} aria-label="Backspace">⌫</button>
      <button type="button" className="osk-key" onMouseDown={keep} onClick={() => o()?.left()} aria-label="Cursor left">←</button>
      <button type="button" className="osk-key" onMouseDown={keep} onClick={() => o()?.right()} aria-label="Cursor right">→</button>
      <button type="button" className="osk-key wide" onMouseDown={keep} onClick={() => o()?.clear()}>Clear</button>
    </div>
  );

  return (
    <div className="osk" role="group" aria-label="On-screen keyboard">
      <div className="osk-bar">
        <span className="pixel">ON-SCREEN KEYBOARD</span>
        <span className="faint mono">{hint}</span>
      </div>
      <div className="osk-body">
        <div className="osk-main">
          {ROWS_LOWER.map((row, ri) => (
            <div key={ri} className="osk-row">
              {ri === 1 && <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => o()?.tab()}>Tab</button>}
              {ri === 2 && <button type="button" className={`osk-key mod ${caps ? "lit" : ""}`} onMouseDown={keep} onClick={() => setCaps((c) => !c)}>Caps</button>}
              {ri === 3 && <button type="button" className={`osk-key mod ${shift ? "lit" : ""}`} onMouseDown={keep} onClick={() => setShift((s) => !s)}>Shift</button>}
              {row.map((k) => {
                const label = /^[a-z]$/.test(k) ? (shift !== caps ? k.toUpperCase() : k) : shift && SHIFTED[k] ? SHIFTED[k] : k;
                return <button key={k} type="button" className="osk-key" onMouseDown={keep} onClick={() => press(k)}>{label}</button>;
              })}
              {ri === 0 && <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => o()?.backspace()}>⌫ Back</button>}
              {ri === 2 && <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => o()?.enter()}>Enter ↵</button>}
              {ri === 3 && <button type="button" className={`osk-key mod ${shift ? "lit" : ""}`} onMouseDown={keep} onClick={() => setShift((s) => !s)}>Shift</button>}
            </div>
          ))}
          <div className="osk-row">
            <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => o()?.left()} aria-label="Cursor left">←</button>
            <button type="button" className="osk-key space" onMouseDown={keep} onClick={() => o()?.insert(" ")}>space</button>
            <button type="button" className="osk-key mod" onMouseDown={keep} onClick={() => o()?.right()} aria-label="Cursor right">→</button>
          </div>
        </div>
        {numpad}
      </div>
    </div>
  );
}
