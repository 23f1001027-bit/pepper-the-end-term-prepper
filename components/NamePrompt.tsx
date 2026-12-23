"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePepper } from "./PepperProvider";
import { getJSON } from "@/lib/getjson";
import { checkDisplayName, DISPLAY_NAME_MAX } from "@/lib/validate";

/** First visit after signing in: pick a display name. It can't be skipped or changed later, so it asks twice. */
export function NamePrompt() {
  const { signedIn, user } = usePepper();
  const path = usePathname();
  return signedIn && user && !user.name && path !== "/" && path !== "/signin" ? <Prompt /> : null;
}

function Prompt() {
  const { chooseName, leave, toast } = usePepper();
  const box = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [hint, setHint] = useState<{ for: string; free: boolean; why?: string } | null>(null);
  const want = checkDisplayName(name);
  const clean = "error" in want ? null : want.name;

  useEffect(() => { if (!box.current?.open) box.current?.showModal(); }, []);

  // Look the name up once they stop typing.
  useEffect(() => {
    if (!clean) return;
    let stale = false;
    const t = setTimeout(() => {
      getJSON<{ free: boolean; why?: string }>(`/api/account/name?name=${encodeURIComponent(clean)}`, 2)
        .then((d) => !stale && setHint({ for: clean, ...d }))
        .catch(() => {}); // only a hint: the real check happens when they confirm
    }, 350);
    return () => { stale = true; clearTimeout(t); };
  }, [clean]);

  const known = hint?.for === clean ? hint : null;
  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if ("error" in want) return setErr(want.error);
    if (known && !known.free) return setErr(known.why ?? "That name is taken. Try another one.");
    setErr(null);
    setSure(true);
  };
  const confirm = async () => {
    setBusy(true);
    const problem = await chooseName(clean!);
    setBusy(false);
    if (problem) { setErr(problem); setHint(null); setSure(false); } else toast(`Nice to meet you, ${clean}!`, "👋");
  };
  const typing = name.trim().length > 0;
  const message = err ?? (typing && "error" in want ? want.error : known && !known.free ? known.why : null);

  return (
    <dialog ref={box} className="modal name-modal" aria-labelledby="name-title" onCancel={(e) => { e.preventDefault(); if (sure && !busy) setSure(false); }} onClose={() => box.current?.showModal()}>
      <span className="tape tr pink" />
      {!sure ? (
        <form onSubmit={next}>
          <h2 id="name-title" className="display">Pick your display name</h2>
          <p>This is the name classmates see on any tip you share. A nickname is fine, and it doesn’t have to be your real name.</p>
          <label className="eyebrow" htmlFor="name-in">Display name</label>
          <input id="name-in" className="input" value={name} maxLength={DISPLAY_NAME_MAX} autoFocus autoComplete="off" spellCheck={false} aria-describedby="name-say" aria-invalid={!!message}
            onChange={(e) => { setName(e.target.value); setErr(null); }} />
          <p id="name-say" className={`name-say ${message ? "bad" : known?.free ? "good" : ""}`} role="status">
            {message ?? (known?.free ? "✓ That one’s free" : `Up to ${DISPLAY_NAME_MAX} characters. Everyone’s name is different.`)}
          </p>
          <p className="name-once"><strong>You can only choose once.</strong> It can’t be changed after you set it.</p>
          <div className="row name-row">
            <button type="button" className="linklike" onClick={leave}>Sign out instead</button>
            <button type="submit" className="btn yellow" disabled={!typing}>Continue</button>
          </div>
        </form>
      ) : (
        <div>
          <h2 id="name-title" className="display">Are you sure?</h2>
          <p>Do you want this to be your username?</p>
          <p className="name-big">{clean}</p>
          <p className="name-once"><strong>This is permanent.</strong> You won’t be able to change it later.</p>
          <div className="row name-row">
            <button type="button" className="btn ghost" onClick={() => setSure(false)} disabled={busy} autoFocus>Go back</button>
            <button type="button" className="btn yellow" onClick={confirm} disabled={busy}>{busy ? "Saving…" : "Yes, use this name"}</button>
          </div>
        </div>
      )}
    </dialog>
  );
}
