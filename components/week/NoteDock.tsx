"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { NoteBox } from "../NoteBox";
import { usePepper } from "../PepperProvider";
import { useBrokenKeyboard } from "../practice/BrokenKeyboard";
import { useCurrentSection } from "./useCurrentSection";

const WIDE = "(min-width: 1280px)"; // same number as in desk.css
const PREF = "pepper-notes-panel";
const SETTLE_MS = 300; // scrolling past a section isn't reading it
const TYPING_MS = 4000; // never swap notes under someone who's mid-sentence

/**
 * One notes panel for the whole explainer. It shows the note of the section being read and changes along with the
 * scrolling. Beside the text on wide screens, a panel at the bottom on others. "Stay" keeps it on one section.
 */
export function NoteDock({ week, concepts }: { week: string; concepts: { id: string; title: string; color: string }[] }) {
  const { notes } = usePepper();
  const bk = useBrokenKeyboard();
  const ids = useMemo(() => concepts.map((c) => c.id), [concepts]);
  const reading = useCurrentSection(ids);
  const [shown, setShown] = useState(ids[0]);
  const [pinned, setPinned] = useState(false);
  const [wide, setWide] = useState<boolean | null>(null); // null until the browser has looked; the CSS copes until then
  const [open, setOpen] = useState(true);
  const touched = useRef(0);
  const dock = useRef<HTMLElement>(null);

  useEffect(() => {
    const m = matchMedia(WIDE);
    const look = () => {
      setWide(m.matches);
      setOpen(m.matches && localStorage.getItem(PREF) !== "closed");
    };
    look();
    m.addEventListener("change", look);
    return () => m.removeEventListener("change", look);
  }, []);

  useEffect(() => {
    if (pinned || reading === shown) return;
    let t: ReturnType<typeof setTimeout>;
    const move = () => {
      const wait = touched.current + TYPING_MS - Date.now();
      if (wait > 0) t = setTimeout(move, wait);
      else setShown(reading);
    };
    t = setTimeout(move, SETTLE_MS);
    return () => clearTimeout(t);
  }, [reading, shown, pinned]);

  // Phones: sit on top of the system keyboard instead of behind it.
  useEffect(() => {
    const v = window.visualViewport;
    if (!v || !open) return;
    const lift = () => dock.current?.style.setProperty("--kb", `${v.scale > 1.05 ? 0 : Math.max(0, Math.round(innerHeight - v.height - v.offsetTop))}px`);
    lift();
    v.addEventListener("resize", lift);
    v.addEventListener("scroll", lift);
    return () => { v.removeEventListener("resize", lift); v.removeEventListener("scroll", lift); };
  }, [open]);

  const toggle = (next: boolean) => {
    setOpen(next);
    touched.current = 0;
    if (wide) localStorage.setItem(PREF, next ? "open" : "closed");
  };
  const c = concepts.find((x) => x.id === shown) ?? concepts[0];
  const n = concepts.indexOf(c) + 1;
  const scope = `${week}/learn/${c.id}`;
  const touch = () => { touched.current = Date.now(); };

  return (
    <aside ref={dock} className={`notedock ${wide === null ? "boot" : ""} ${open ? "open" : "shut"} ${bk.on ? "kb" : ""}`} style={{ ["--c" as string]: `var(--${c.color})` }} aria-label="Notes for the section you're reading">
      <button type="button" className="notedock-pill" onClick={() => toggle(true)} aria-expanded={open}>
        <span aria-hidden>✎</span>
        <span className="notedock-pill-t">Notes · {c.title}</span>
        {notes[scope] && <span className="notedock-dot" title="You have a note here" />}
      </button>
      {open && (
        <div className="notedock-panel" onKeyDownCapture={touch} onInputCapture={touch} onClickCapture={touch}>
          <div className="notedock-head">
            <span className="mono">{pinned ? "Staying on" : "Now reading"} {String(n).padStart(2, "0")}</span>
            <span className="spacer" />
            <button type="button" className={`notedock-btn ${pinned ? "on" : ""}`} aria-pressed={pinned} onClick={() => { touched.current = 0; setPinned((p) => !p); }} title={pinned ? "Follow my scrolling again" : "Keep this note open while I scroll"}>{pinned ? "Follow me" : "Stay here"}</button>
            <button type="button" className="notedock-btn" onClick={() => toggle(false)} aria-label="Hide notes">Hide</button>
          </div>
          <NoteBox key={scope} scope={scope} title={c.title} prompt="In your own words…" />
        </div>
      )}
    </aside>
  );
}
