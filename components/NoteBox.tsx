"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePepper } from "./PepperProvider";
import { PublicTips } from "./PublicTips";
import { RichEditor, type EditorOps } from "./RichEditor";
import { BKToggle, OnScreenKeyboard, useBrokenKeyboard } from "./practice/BrokenKeyboard";
import { K } from "@/lib/progress";
import { countWords, noteFits, NOTE_WORDS_MAX, noteText } from "@/lib/richnote";
import { nextSlot, slotWait } from "@/lib/saver";
import { draftKey, readJSON, supersedes, writeJSON, type Draft } from "@/lib/browser";

const AUTOSAVE_MS = 10_000;
type Status = "idle" | "dirty" | "saving" | "saved" | "retry" | "long" | "held";
const hhmm = (ms: number) => new Date(ms).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
const clock = (d: Date) => d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/**
 * Notes autosave every 10 seconds while you type: to the account, or to this browser until the next shared save time
 * (lib/budget.ts).
 * Every keystroke is also kept as a draft in this browser until the server confirms the save, so a crash,
 * a closed tab or an outage doesn't lose anything: the draft comes back next time.
 */
export function NoteBox({ scope, title = "My notes", prompt, showTips = true }: { scope: string; title?: string; prompt?: string; showTips?: boolean }) {
  const { notes, saveNote, isShared, every, signedIn, guest, user, progress, setProgress } = usePepper();
  const path = usePathname();
  const bk = useBrokenKeyboard();
  const ops = useRef<EditorOps | null>(null);
  const setContent = useRef<((body: string) => void) | null>(null);
  const existing = notes[scope];
  const [body, setBody] = useState(existing?.body ?? "");
  const [count, setCount] = useState(() => countWords(noteText(existing?.body ?? "")));
  const [isPublic, setPublic] = useState(existing?.isPublic ?? false);
  const [status, setStatus] = useState<Status>("idle");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [due, setDue] = useState<number | null>(null); // when the next autosave fires
  const [left, setLeft] = useState(10);
  const [restored, setRestored] = useState(false);
  const [olderDraft, setOlderDraft] = useState<Draft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saved = useRef(""); // what the account has: a note from before the word limit may stay as long as it was
  const base = useRef<string | undefined>(undefined); // see Draft
  const lastSent = useRef<string | null>(null);
  const dirty = useRef(false);
  if (existing && !existing.held) {
    saved.current = existing.body;
    if (!dirty.current || existing.body === lastSent.current) base.current = existing.updatedAt;
  }
  const hydrated = useRef(false);
  const [tipsKey, setTipsKey] = useState(0);
  const latest = useRef({ body, isPublic });
  const key = user ? draftKey(user.email, scope) : null;
  const keyRef = useRef(key);
  keyRef.current = key;

  const stop = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; setDue(null); };
  /** Starts the 10-second countdown if it isn't already running (typing doesn't push it back). */
  const arm = () => {
    if (timer.current) return;
    setDue(Date.now() + AUTOSAVE_MS);
    timer.current = setTimeout(() => { timer.current = null; persist(); }, AUTOSAVE_MS);
  };
  const keepDraft = () => { if (keyRef.current) writeJSON(localStorage, keyRef.current, { ...latest.current, at: new Date().toISOString(), base: base.current }); };

  const persist = async (now = false) => {
    stop();
    const sent = latest.current;
    if (!noteFits(sent.body, saved.current)) return setStatus("long");
    setStatus("saving");
    lastSent.current = sent.body;
    const ok = await saveNote(scope, sent.body, sent.isPublic, true, now || (isShared(scope) && !sent.body.trim()));
    if (ok === "held") { setRestored(false); if (latest.current === sent) return setStatus("held"); setStatus("dirty"); return arm(); }
    if (!ok) { setStatus("retry"); return arm(); }
    setSavedAt(new Date());
    setRestored(false);
    if (latest.current === sent) {
      dirty.current = false;
      if (keyRef.current) writeJSON(localStorage, keyRef.current, null);
      setStatus("saved");
    } else {
      setStatus("dirty"); // typed more while it was saving
      arm();
    }
    if (sent.isPublic) setTipsKey((k) => k + 1);
  };
  const persistRef = useRef(persist);
  persistRef.current = persist;

  const show = (d: { body: string; isPublic: boolean }) => {
    latest.current = { body: d.body, isPublic: d.isPublic };
    setBody(d.body);
    setCount(countWords(noteText(d.body)));
    setPublic(d.isPublic);
    setContent.current?.(d.body);
  };

  // Load the stored note once data arrives, or the unsaved draft from last time if there is one.
  useEffect(() => {
    if (!signedIn || !key || hydrated.current) return;
    hydrated.current = true;
    const stored = notes[scope];
    const draft = readJSON<Draft>(localStorage, key);
    if (draft) base.current = draft.base;
    const differs = draft && typeof draft.body === "string" && (draft.body !== (stored?.body ?? "") || draft.isPublic !== (stored?.isPublic ?? false));
    if (draft && !differs && !stored?.held && draft.body) writeJSON(localStorage, key, null);
    if (draft && stored?.held && slotWait()) { show(draft); dirty.current = true; return setStatus("held"); }
    if (draft && (differs || stored?.held) && (stored?.held || supersedes(draft, stored))) {
      show(draft);
      dirty.current = true;
      setRestored(true);
      setStatus("dirty");
      arm();
      return;
    }
    base.current = stored?.updatedAt ?? draft?.base;
    if (differs) setOlderDraft(draft); // the account has something newer (another device): let them choose
    show({ body: stored?.body ?? "", isPublic: stored?.isPublic ?? false });
  }, [signedIn, key, notes, scope]); // eslint-disable-line react-hooks/exhaustive-deps

  // The provider sent a held note at the shared save time.
  const sentLater = status === "held" && !!existing && !existing.held && existing.body === body;
  useEffect(() => {
    if (sentLater) { dirty.current = false; setSavedAt(new Date()); setStatus("saved"); }
  }, [sentLater]);

  // A newer version arrived from another device while this box was just sitting here.
  useEffect(() => {
    if (!hydrated.current || dirty.current || !existing || existing.held) return;
    if (existing.body !== latest.current.body || existing.isPublic !== latest.current.isPublic) show(existing);
  }, [existing]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next: { body: string; isPublic: boolean }) => {
    latest.current = next;
    dirty.current = true;
    keepDraft();
    setStatus((s) => (s === "saving" ? s : "dirty"));
    arm();
  };

  const onChange = (b: string, text: string) => {
    const next = text.trim() ? b : "";
    setBody(next);
    setCount(countWords(text));
    if (!noteFits(next, saved.current)) {
      latest.current = { body: next, isPublic: latest.current.isPublic };
      dirty.current = true;
      keepDraft();
      stop();
      return setStatus("long");
    }
    if (bk.on && !progress[K.bk]?.value?.used && text.trim()) setProgress(K.bk, { used: true });
    change({ body: next, isPublic: latest.current.isPublic });
  };

  const flush = () => { if (dirty.current && timer.current) persistRef.current(); };

  useEffect(() => {
    const leave = () => { if (document.visibilityState === "hidden" && dirty.current && timer.current) persistRef.current(); };
    document.addEventListener("visibilitychange", leave);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", leave);
      window.removeEventListener("pagehide", leave);
      if (dirty.current && timer.current) persistRef.current(); // moving to another page
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!due) return;
    const tick = () => setLeft(Math.max(1, Math.ceil((due - Date.now()) / 1000)));
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [due]);

  const togglePublic = () => {
    const next = !isPublic;
    setPublic(next);
    if (!body) { latest.current = { body, isPublic: next }; return; }
    change({ body: latest.current.body, isPublic: next });
    persist(!next && isShared(scope)); // unsharing can't wait
  };

  const label =
    status === "saving" ? "saving…"
    : status === "dirty" ? `${restored ? "restored · " : ""}autosaves in ${left}s`
    : status === "retry" ? `couldn’t reach Pepper · kept on this device · retrying in ${left}s`
    : status === "held" ? `kept on this device · reaches your account around ${hhmm(nextSlot())}`
    : status === "long" ? `over ${NOTE_WORDS_MAX} words · trim it to save`
    : status === "saved" && savedAt ? `saved ✓ ${clock(savedAt)}`
    : existing ? "saved ✓"
    : every ? "private · autosaves as you type" : "private · autosaves every 10s";

  if (!signedIn && !guest) return <section className="notebox notebox-guest" aria-label={title} aria-busy="true"><div className="notebox-head"><span className="notebox-title">✎ {title}</span><span className="notebox-status mono">loading…</span></div></section>;

  if (!signedIn) {
    return (
      <section className="notebox notebox-guest" aria-label={title}>
        <div className="notebox-head">
          <span className="notebox-title">✎ {title}</span>
          </div>
        <p className="notebox-guest-msg">
          <span className="muted"><Link href={`/signin?next=${encodeURIComponent(path || "/")}`}>Sign in</Link> to write notes here. They autosave as you type; without an account, nothing is saved.</span>
        </p>
      </section>
    );
  }

  return (
    <section className="notebox" aria-label={title}>
      <div className="notebox-head">
        <span className="notebox-title">✎ {title}</span>
        <span className={`notebox-status mono ${status}`}>
          {label}
          {/* Taking focus from the editor would save (and redraw) before the click lands, hence onMouseDown. */}
          {(status === "dirty" || status === "retry" || status === "held") && <button type="button" className="linkbtn notebox-now" onMouseDown={(e) => e.preventDefault()} onClick={() => persist(true)}>save now</button>}
          <span className="sr-only" aria-live="polite">{status === "saved" ? "Note saved" : status === "retry" ? "Note not saved yet, retrying" : ""}</span>
        </span>
      </div>
      {olderDraft && (
        <div className="notebox-draft" role="note">
          <span>There’s an unsaved draft on this device from {new Date(olderDraft.at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}, older than the saved note.</span>
          <button type="button" className="linkbtn" onClick={() => { show(olderDraft); setOlderDraft(null); change({ body: olderDraft.body, isPublic: olderDraft.isPublic }); }}>use the draft</button>
          <button type="button" className="linkbtn" onClick={() => { if (key) writeJSON(localStorage, key, null); setOlderDraft(null); }}>discard it</button>
        </div>
      )}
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
        <span className={`mono ${count > NOTE_WORDS_MAX ? "bad-count" : "faint"}`} style={{ fontSize: ".7rem" }}>{count}/{NOTE_WORDS_MAX} words</span>
        <Link href="/notes" className="linkbtn" style={{ fontSize: ".66rem" }}>All my notes</Link>
      </div>
      {showTips && <PublicTips scope={scope} refreshKey={tipsKey} />}
    </section>
  );
}
