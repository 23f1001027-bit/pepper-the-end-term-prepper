"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePepper } from "./PepperProvider";
import { PublicTips } from "./PublicTips";
import { RichEditor, type EditorOps } from "./RichEditor";
import { BKToggle, OnScreenKeyboard, useBrokenKeyboard } from "./practice/BrokenKeyboard";
import { K } from "@/lib/progress";
import { NOTE_TEXT_MAX, noteText } from "@/lib/richnote";

export function NoteBox({ scope, title = "My notes", prompt, showTips = true }: { scope: string; title?: string; prompt?: string; showTips?: boolean }) {
  const { notes, saveNote, signedIn, loaded, progress, setProgress } = usePepper();
  const path = usePathname();
  const bk = useBrokenKeyboard();
  const ops = useRef<EditorOps | null>(null);
  const setContent = useRef<((body: string) => void) | null>(null);
  const existing = notes[scope];
  const [body, setBody] = useState(existing?.body ?? "");
  const [count, setCount] = useState(() => noteText(existing?.body ?? "").length);
  const [isPublic, setPublic] = useState(existing?.isPublic ?? false);
  const [status, setStatus] = useState<"idle" | "dirty" | "saving" | "saved" | "long">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydrated = useRef(false);
  const [tipsKey, setTipsKey] = useState(0);
  const latest = useRef({ body, isPublic });
  latest.current = { body, isPublic };

  // Load the stored note once data arrives.
  useEffect(() => {
    if (signedIn && loaded && !hydrated.current) {
      hydrated.current = true;
      const b = notes[scope]?.body ?? "";
      setBody(b);
      setCount(noteText(b).length);
      setPublic(notes[scope]?.isPublic ?? false);
      setContent.current?.(b);
    }
  }, [signedIn, loaded, notes, scope]);

  const persist = async (b: string, pub: boolean) => {
    if (noteText(b).length > NOTE_TEXT_MAX) return setStatus("long");
    setStatus("saving");
    const ok = await saveNote(scope, b, pub);
    setStatus(ok ? "saved" : "dirty");
    if (ok && pub) setTipsKey((k) => k + 1);
  };

  const onChange = (b: string, text: string) => {
    const empty = !text.trim();
    const next = empty ? "" : b;
    setBody(next);
    setCount(text.length);
    if (text.length > NOTE_TEXT_MAX) {
      setStatus("long");
      if (timer.current) clearTimeout(timer.current);
      return;
    }
    setStatus("dirty");
    if (bk.on && !progress[K.bk]?.value?.used && text.trim()) setProgress(K.bk, { used: true });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => persist(next, latest.current.isPublic), 900);
  };

  const flush = () => {
    if (status !== "dirty") return;
    if (timer.current) clearTimeout(timer.current);
    persist(latest.current.body, latest.current.isPublic);
  };

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const togglePublic = () => {
    const next = !isPublic;
    setPublic(next);
    if (body) persist(body, next);
  };

  if (!signedIn) {
    return (
      <section className="notebox notebox-guest" aria-label={title}>
        <div className="notebox-head">
          <span className="notebox-title hand">✎ {title}</span>
          <span className="notebox-status mono">🔒 members only</span>
        </div>
        <p className="notebox-guest-msg">
          <Link href={`/signin?next=${encodeURIComponent(path || "/")}`} className="btn sm yellow">Sign in with your DS email</Link>
          <span className="muted">to write notes here (bold, lists, checklists and more) and to read classmates’ tips.</span>
        </p>
      </section>
    );
  }

  return (
    <section className="notebox" aria-label={title}>
      <div className="notebox-head">
        <span className="notebox-title hand">✎ {title}</span>
        <span className={`notebox-status mono ${status}`} aria-live="polite">
          {status === "saving" ? "saving…" : status === "saved" ? "saved ✓" : status === "dirty" ? "typing…" : status === "long" ? "too long — not saved" : existing ? "saved" : "private · autosaves"}
        </span>
      </div>
      <RichEditor
        initial={body}
        onChange={onChange}
        onBlur={flush}
        label={title}
        locked={bk.on}
        opsRef={ops}
        setContentRef={setContent}
        placeholder={bk.on ? "Broken keyboard mode: click into the box, then type with the on-screen keyboard below…" : (prompt ?? "What did you learn? What tripped you up? A trick worth remembering?")}
      />
      {bk.on && <OnScreenKeyboard ops={ops} />}
      <div className="notebox-foot">
        <label className="switch">
          <input type="checkbox" checked={isPublic} onChange={togglePublic} />
          <span className="switch-ui" aria-hidden />
          <span className="mono">{isPublic ? "Shared as a tip (shows your display name)" : "Private — only you"}</span>
        </label>
        <BKToggle compact />
        <span className="spacer" />
        <span className={`mono ${count > NOTE_TEXT_MAX ? "bad-count" : "faint"}`} style={{ fontSize: ".7rem" }}>{count}/{NOTE_TEXT_MAX}</span>
        <Link href="/notes" className="linkbtn" style={{ fontSize: ".66rem" }}>All my notes</Link>
      </div>
      {showTips && <PublicTips scope={scope} refreshKey={tipsKey} />}
    </section>
  );
}
