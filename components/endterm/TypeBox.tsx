"use client";
import { useRef } from "react";
import { BKToggle, OnScreenKeyboard, useBrokenKeyboard, type KeyOps } from "../practice/BrokenKeyboard";

/** A plain text box, like the one in the exam. With the broken keyboard on, only the on-screen keys type. */
export function TypeBox({ value, onChange, max, label, placeholder, className, onBlur, tools = true }: {
  value: string; onChange: (v: string) => void; max: number; label: string; placeholder: string; className: string; onBlur?: () => void; tools?: boolean;
}) {
  const bk = useBrokenKeyboard();
  const box = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);

  const move = (p: number) => {
    caret.current = p;
    requestAnimationFrame(() => { const b = box.current; if (b) { b.focus(); b.setSelectionRange(p, p); } });
  };
  const splice = (from: number, to: number, ins: string) => {
    const cur = box.current?.value ?? value;
    onChange((cur.slice(0, from) + ins + cur.slice(to)).slice(0, max));
    move(Math.min(max, from + ins.length));
  };
  const at = () => { const b = box.current!; return caret.current !== null && document.activeElement !== b ? [caret.current, caret.current] : [b.selectionStart, b.selectionEnd]; };
  const ops = useRef<KeyOps | null>(null);
  ops.current = {
    insert: (t) => { const [a, b] = at(); splice(a, b, t); },
    backspace: () => { const [a, b] = at(); splice(a === b ? Math.max(0, a - 1) : a, b, ""); },
    enter: () => { const [a, b] = at(); splice(a, b, "\n"); },
    tab: () => { const [a, b] = at(); splice(a, b, "  "); },
    left: () => move(Math.max(0, at()[0] - 1)),
    right: () => move(Math.min(value.length, at()[1] + 1)),
    clear: () => { onChange(""); move(0); },
  };

  return (
    <>
      <textarea
        ref={box} className={className} value={value} maxLength={max} spellCheck={false} aria-label={label} onBlur={onBlur}
        placeholder={bk.on ? "Use the on-screen keys below…" : placeholder}
        inputMode={bk.on ? "none" : undefined}
        onChange={(e) => { if (!bk.on) onChange(e.target.value); }}
        onKeyDown={(e) => { if (bk.on && !/^(Tab|Arrow|Home|End|Escape)/.test(e.key)) e.preventDefault(); }}
        onSelect={(e) => { caret.current = e.currentTarget.selectionStart; }}
      />
      {tools && <BKToggle compact />}
      {bk.on && <OnScreenKeyboard ops={ops} hint="mouse or touch only" />}
    </>
  );
}
