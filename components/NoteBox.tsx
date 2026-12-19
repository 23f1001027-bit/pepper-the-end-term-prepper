"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePepper } from "./PepperProvider";
import { PublicTips } from "./PublicTips";
import { BKToggle, OnScreenKeyboard, lockProps, useBrokenKeyboard } from "./practice/BrokenKeyboard";
import { K } from "@/lib/progress";

const MAX = 6000;

export function NoteBox({ scope, title = "My notes", prompt, showTips = true }: { scope: string; title?: string; prompt?: string; showTips?: boolean }) {
  const { notes, saveNote, signedIn, loaded, progress, setProgress } = usePepper();
  const bk = useBrokenKeyboard();
  const areaRef = useRef<HTMLTextAreaElement | null>(null);
  const existing = notes[scope];
  const [text, setText] = useState(existing?.body ?? "");
  const [isPublic, setPublic] = useState(existing?.isPublic ?? false);
  const [status, setStatus] = useState<"idle" | "dirty" | "saving" | "saved">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydrated = useRef(false);
  const [tipsKey, setTipsKey] = useState(0);

  // Load the stored note once data arrives.
  useEffect(() => {
    if (loaded && !hydrated.current) {
      hydrated.current = true;
      setText(notes[scope]?.body ?? "");
      setPublic(notes[scope]?.isPublic ?? false);
    }
  }, [loaded, notes, scope]);

  const persist = async (body: string, pub: boolean) => {
    setStatus("saving");
    const ok = await saveNote(scope, body, pub);
    setStatus(ok ? "saved" : "dirty");
    if (ok && pub) setTipsKey((k) => k + 1);
  };

  const onChange = (v: string) => {
    setText(v);
    setStatus("dirty");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => persist(v, isPublic), 900);
  };

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const onOSK = (v: string) => {
    onChange(v);
    if (!progress[K.bk]?.value?.used) setProgress(K.bk, { used: true });
  };

  const togglePublic = () => {
    const next = !isPublic;
    setPublic(next);
    if (text.trim()) persist(text, next);
  };

  if (!signedIn) return null;

  return (
    <section className="notebox" aria-label={title}>
      <div className="notebox-head">
        <span className="notebox-title hand">✎ {title}</span>
        <span className={`notebox-status mono ${status}`} aria-live="polite">
          {status === "saving" ? "saving…" : status === "saved" ? "saved ✓" : status === "dirty" ? "typing…" : existing ? "saved" : "private · autosaves"}
        </span>
      </div>
      <textarea
        ref={areaRef}
        className="notebox-area"
        value={text}
        maxLength={MAX}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => { if (status === "dirty") { if (timer.current) clearTimeout(timer.current); persist(text, isPublic); } }}
        placeholder={bk.on ? "Broken keyboard mode: click into the box, then type with the on-screen keyboard below…" : (prompt ?? "What did you learn? What tripped you up? A trick worth remembering?")}
        rows={4}
        aria-label={title}
        {...lockProps(bk.on)}
      />
      {bk.on && <OnScreenKeyboard target={areaRef} value={text} onChange={onOSK} />}
      <div className="notebox-foot">
        <label className="switch">
          <input type="checkbox" checked={isPublic} onChange={togglePublic} />
          <span className="switch-ui" aria-hidden />
          <span className="mono">{isPublic ? "Shared as a tip (shows your display name)" : "Private — only you"}</span>
        </label>
        <BKToggle compact />
        <span className="spacer" />
        <span className="faint mono" style={{ fontSize: ".7rem" }}>{text.length}/{MAX}</span>
        <Link href="/notes" className="linkbtn" style={{ fontSize: ".66rem" }}>All my notes</Link>
      </div>
      {showTips && <PublicTips scope={scope} refreshKey={tipsKey} />}
    </section>
  );
}
