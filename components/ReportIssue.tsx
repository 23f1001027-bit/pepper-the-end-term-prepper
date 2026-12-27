"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { archived } from "@/lib/dates";
import { usePepper } from "./PepperProvider";

/** The same form does both jobs: reporting a problem (pop-up, any page) and sending feedback (its own page). */
const COPY = {
  issue: {
    kinds: [
      { id: "wrong-answer", label: "Wrong answer or fact" },
      { id: "unclear", label: "Unclear or typo" },
      { id: "broken", label: "Something's broken" },
      { id: "other", label: "Other" },
    ],
    first: "other",
    legend: "What kind of issue?", ask: "What happened?", hint: "e.g. Practice Q5 says B is right, but I think it's C because…",
    noun: "report", send: "Send report", short: "Please describe the issue in a few words.",
    thanks: "Your report was sent. It helps make Pepper better for everyone.",
  },
  feedback: {
    kinds: [
      { id: "idea", label: "Suggest a feature" },
      { id: "feedback", label: "Give feedback" },
      { id: "praise", label: "Something you like" },
    ],
    first: "idea",
    legend: "What would you like to send?", ask: "Your idea or feedback", hint: "e.g. It would help to have a page that…",
    noun: "message", send: "Send feedback", short: "Please write a few words first.",
    thanks: "Your message was sent. Thank you for helping shape Pepper.",
  },
};
export type FormMode = keyof typeof COPY;
const MAX_IMAGES = 3;
const MAX_TEXT = 2000;
export const OPEN_REPORT = "pepper:report";

type Shot = { id: number; blob: Blob; url: string; name: string };

/** Shrinks a picture to at most ~1600px and re-encodes it as JPEG, so uploads stay small and drop hidden metadata. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  for (const [max, q] of [[1600, 0.85], [1280, 0.75], [1000, 0.7]] as const) {
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * scale));
    c.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/jpeg", q));
    if (blob && blob.size < 1_300_000) return blob;
  }
  throw new Error("too big");
}

export function ReportButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(OPEN_REPORT, on);
    return () => window.removeEventListener(OPEN_REPORT, on);
  }, []);
  return (
    <>
      <button type="button" className="report-fab" onClick={() => setOpen(true)} aria-label="Report an issue" title="Report an issue">
        <span aria-hidden>⚑</span>
        <span className="report-fab-label">Report an issue</span>
      </button>
      {open && <ReportModal onClose={() => setOpen(false)} />}
    </>
  );
}

/** For links elsewhere (e.g. the footer) that should open the same form. */
export function ReportLink({ children = "Report an issue" }: { children?: React.ReactNode }) {
  return (
    <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event(OPEN_REPORT))}>
      {children}
    </button>
  );
}

function ReportModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal report-modal" role="dialog" aria-modal="true" aria-labelledby="report-title" onClick={(e) => e.stopPropagation()}>
        <span className="tape tr pink" />
        <ReportForm mode="issue" onClose={onClose} />
      </div>
    </div>
  );
}

export function ReportForm({ mode, onClose }: { mode: FormMode; onClose?: () => void }) {
  const t = COPY[mode];
  const path = usePathname();
  const { signedIn } = usePepper();
  const [kind, setKind] = useState<string>(t.first);
  const [message, setMessage] = useState("");
  const [includePage, setIncludePage] = useState(true);
  const [contact, setContact] = useState(false);
  const [shots, setShots] = useState<Shot[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const honey = useRef<HTMLInputElement>(null);
  const shotsRef = useRef<Shot[]>([]);
  shotsRef.current = shots;

  useEffect(() => () => shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url)), []);
  const again = () => { setMessage(""); setShots([]); setState("idle"); };

  const addFiles = async (files: FileList | File[]) => {
    setErr(null);
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    if (!list.length) return setErr("Only images can be attached.");
    const room = MAX_IMAGES - shotsRef.current.length;
    if (room <= 0) return setErr(`You can attach up to ${MAX_IMAGES} images.`);
    if (list.length > room) setErr(`Only the first ${room} image${room > 1 ? "s were" : " was"} added (max ${MAX_IMAGES}).`);
    for (const f of list.slice(0, room)) {
      if (f.size > 15_000_000) {
        setErr(`${f.name} is over 15 MB — try a smaller screenshot.`);
        continue;
      }
      try {
        const blob = await shrink(f);
        setShots((s) => [...s, { id: Date.now() + Math.random(), blob, url: URL.createObjectURL(blob), name: f.name || "pasted image" }]);
      } catch {
        setErr(`Couldn't read ${f.name || "that image"}.`);
      }
    }
  };

  const remove = (id: number) =>
    setShots((s) => {
      const gone = s.find((x) => x.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return s.filter((x) => x.id !== id);
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) return setErr(t.short);
    setState("sending");
    setErr(null);
    const fd = new FormData();
    fd.set("message", message.trim());
    fd.set("kind", kind);
    fd.set("page", mode === "issue" && includePage ? path : "");
    fd.set("contact", signedIn && contact ? "1" : "0");
    fd.set("website", honey.current?.value ?? "");
    shots.forEach((s, i) => fd.append("images", s.blob, `shot-${i + 1}.jpg`));
    try {
      const res = await fetch("/api/report", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || `Couldn't send (${res.status})`);
      setState("sent");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Couldn't send it. Please try again.");
      setState("idle");
    }
  };

  return (
      <div
        onPaste={(e) => {
          const imgs = [...e.clipboardData.files].filter((f) => f.type.startsWith("image/"));
          if (imgs.length) {
            e.preventDefault();
            addFiles(imgs);
          }
        }}
      >
        {state === "sent" ? (
          <div className="report-done">
            <div className="report-done-icon" aria-hidden>✓</div>
            <h2 id="report-title" className="display" role="status">Thanks, got it!</h2>
            <p className="muted">{t.thanks}</p>
            {onClose ? <button className="btn yellow" onClick={onClose} autoFocus>Close</button> : <button className="btn yellow" onClick={again} autoFocus>Send another</button>}
          </div>
        ) : (
          <form onSubmit={submit}>
            {mode === "issue" && <>
              <h2 id="report-title" className="display">Report an issue</h2>
              <p className="muted report-intro">Spotted a wrong answer, a typo, or something that doesn’t work? Tell me what happened.</p>
            </>}

            <fieldset className="report-kinds">
              <legend className="eyebrow">{t.legend}</legend>
              {t.kinds.map((k) => (
                <label key={k.id} className={`rk-chip ${kind === k.id ? "on" : ""}`}>
                  <input type="radio" name="kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} />
                  {k.label}
                </label>
              ))}
            </fieldset>

            <label className="eyebrow" htmlFor="report-msg">{t.ask}</label>
            <textarea
              id="report-msg"
              className="input report-text"
              rows={5}
              maxLength={MAX_TEXT}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.hint}
              autoFocus={mode === "issue"}
              required
            />
            <div className="report-count mono faint">{message.length}/{MAX_TEXT}</div>

            <div className="eyebrow">Screenshots <span className="faint">(optional · up to {MAX_IMAGES})</span></div>
            <div
              className={`report-drop ${drag ? "drag" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
            >
              {shots.map((s) => (
                <figure key={s.id} className="report-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.url} alt={`Attachment: ${s.name}`} />
                  <button type="button" className="report-thumb-x" onClick={() => remove(s.id)} aria-label={`Remove ${s.name}`}>✕</button>
                </figure>
              ))}
              {shots.length < MAX_IMAGES && (
                <button type="button" className="report-add" onClick={() => fileRef.current?.click()}>
                  <span aria-hidden>＋</span>
                  <span>Add image</span>
                  <span className="faint mono">or drop / paste</span>
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                hidden
                onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }}
              />
            </div>
            <p className="faint report-fine">Images are shrunk and re-saved as JPEG in your browser before sending, which also strips hidden photo data like location.</p>

            {mode === "issue" && <label className="switch report-opt">
              <input type="checkbox" checked={includePage} onChange={(e) => setIncludePage(e.target.checked)} />
              <span className="switch-ui" aria-hidden />
              <span>Include this page’s address <span className="mono faint">({path})</span></span>
            </label>}
            {signedIn && !archived && (
              <label className="switch report-opt">
                <input type="checkbox" checked={contact} onChange={(e) => setContact(e.target.checked)} />
                <span className="switch-ui" aria-hidden />
                <span>Include my DS email so I can be contacted about this</span>
              </label>
            )}
            <input ref={honey} name="website" tabIndex={-1} autoComplete="off" className="report-honey" aria-hidden />

            {err && <p className="report-err" role="alert">{err}</p>}
            {archived && <p className="report-err">This site is archived, so messages aren’t collected any more.</p>}
            <p className="faint report-fine">
              {mode === "issue" ? "Reports are" : "It’s"} anonymous{signedIn ? " unless you tick the email box" : ""}. Don’t include passwords, tokens or personal details.
            </p>
            <div className="row" style={{ justifyContent: "flex-end", gap: 10 }}>
              {onClose && <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>}
              <button type="submit" className="btn yellow" disabled={archived || state === "sending"}>{state === "sending" ? "Sending…" : t.send}</button>
            </div>
          </form>
        )}
      </div>
  );
}
