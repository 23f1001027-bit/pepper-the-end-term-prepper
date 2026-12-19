"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * A word with a dotted underline. Hover, focus or tap it to see a plain-words
 * explanation. The bubble is portalled to <body> so it never gets clipped.
 */
export function Tip({ tip, children }: { tip: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; below: boolean } | null>(null);
  const ref = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const id = useId();
  const openedAt = useRef(0);
  // On touch screens a tap fires hover + focus + click in a row; don't let the click undo the open.
  const show = () => { if (!open) { openedAt.current = Date.now(); setOpen(true); } };

  useLayoutEffect(() => {
    if (!open || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const w = bubble.current?.offsetWidth ?? 260;
    const h = bubble.current?.offsetHeight ?? 60;
    const vw = window.innerWidth;
    const below = r.top - h - 10 < 70; // not enough room above (sticky header)
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8);
    setPos({ top: below ? r.bottom + 8 : r.top - h - 8, left, below });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    const outside = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    window.addEventListener("scroll", close, { passive: true, capture: true });
    window.addEventListener("resize", close);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("scroll", close, { capture: true });
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  return (
    <>
      <button
        ref={ref}
        type="button"
        className={`tip ${open ? "open" : ""}`}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          if (open && Date.now() - openedAt.current < 500) return;
          if (open) setOpen(false); else show();
        }}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") show(); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false); }}
        onFocus={show}
        onBlur={() => setOpen(false)}
      >
        {children}
      </button>
      {open && typeof document !== "undefined" &&
        createPortal(
          <span
            ref={bubble}
            id={id}
            role="tooltip"
            className={`tip-bubble ${pos?.below ? "below" : ""}`}
            style={pos ? { top: pos.top, left: pos.left } : { top: -9999, left: -9999 }}
          >
            {tip}
          </span>,
          document.body,
        )}
    </>
  );
}

/** Title + one line telling you exactly what to do. */
export function VizHead({ title, how }: { title: ReactNode; how: ReactNode }) {
  return (
    <div className="viz-head">
      <div className="viz-label mono">Try it · {title}</div>
      <p className="viz-how"><span aria-hidden>👆</span> {how}</p>
    </div>
  );
}

/** Plain-words running commentary on whatever you just clicked. `k` changes → the box pops. */
export function Narrator({ k, children, tone = "info", label = "What just happened" }: { k: string | number; children: ReactNode; tone?: "info" | "good" | "bad"; label?: string }) {
  return (
    <div className={`narrator ${tone}`} aria-live="polite">
      <span className="narrator-h mono">{label}</span>
      <div key={k} className="narrator-body">{children}</div>
    </div>
  );
}
