"use client";
import { useState } from "react";
import { signOutAction } from "@/app/actions";
import { usePepper } from "../PepperProvider";
import { HeatMeter } from "../HomeStats";
import { DownloadNotes, DownloadPdf } from "../DownloadNotes";
import { clearPrivate } from "@/lib/browser";
import { ReplayTour } from "../Tour";
import { SHUTDOWN_LABEL } from "@/lib/dates";

export function ProfilePanel({ email }: { email: string }) {
  const { user, leave, setName, notes, progress, toast } = usePepper();
  const [name, setNameInput] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const shown = name ?? user?.name ?? "";

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const n = await setName(shown);
    setSaving(false);
    if (n) { setNameInput(null); toast("Name updated", "✓"); }
  };

  const del = async () => {
    setDeleting(true);
    setErr(null);
    const r = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm }) });
    if (!r.ok) {
      setErr((await r.json().catch(() => ({}))).error ?? "Couldn’t delete. Try again.");
      setDeleting(false);
      return;
    }
    localStorage.removeItem("pepper-bk");
    localStorage.removeItem("pepper-bk-seen");
    if (user) clearPrivate(user.email);
    await signOutAction();
    window.location.assign("/?deleted=1");
  };

  return (
    <div className="profile grid-2">
      <div className="card hard">
        <div className="eyebrow">Display name</div>
        <form onSubmit={saveName} className="row" style={{ marginTop: 8 }}>
          <input className="input" value={shown} maxLength={40} onChange={(e) => setNameInput(e.target.value)} aria-label="Display name" />
          <button className="btn sm yellow" disabled={saving || !shown.trim() || shown === user?.name}>{saving ? "Saving…" : "Save"}</button>
        </form>
        <p className="faint" style={{ fontSize: ".85rem" }}>Shown on the top right and next to any note you share as a public tip. A nickname is totally fine.</p>
        <div className="eyebrow" style={{ marginTop: 18 }}>Signed in as</div>
        <p className="mono">{email}</p>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn ghost sm" onClick={leave}>Sign out</button>
          <ReplayTour />
        </div>
      </div>

      <div className="card hard"><HeatMeter /></div>

      <div className="card">
        <div className="eyebrow">Your data</div>
        <p>Pepper stores exactly four things about you:</p>
        <ul className="checklist">
          <li>your <strong>DS email</strong> (to know it’s you)</li>
          <li>your <strong>display name</strong> (top right, and on tips you share)</li>
          <li>your <strong>notes</strong> ({Object.keys(notes).length}) and <strong>progress</strong> ({Object.keys(progress).length} entries)</li>
          <li>your <strong>thumbs up and down</strong> on classmates’ tips (others only see the totals)</li>
        </ul>
        <p className="faint" style={{ fontSize: ".85rem" }}>No profile photo, no analytics, no tracking cookies. The Broken Keyboard and theme preferences live only in this browser.</p>
        <div className="row" style={{ gap: 8 }}>
          <DownloadPdf label="Download my notes (PDF)" />
          <DownloadNotes />
          <a className="btn ghost sm" href="/api/account/export" download>Download all my data (JSON)</a>
        </div>
        <p className="faint" style={{ fontSize: ".85rem" }}>Everything here is deleted automatically when Pepper shuts down on {SHUTDOWN_LABEL}.</p>
      </div>

      <div className="card danger-zone">
        <div className="eyebrow" style={{ color: "var(--red)" }}>Danger zone</div>
        <h3 style={{ margin: "6px 0" }}>Delete my account</h3>
        <p className="muted">Permanently deletes your email, name, every note (including public tips) and all progress and votes. This cannot be undone.</p>
        <label className="faint" htmlFor="del-confirm" style={{ fontSize: ".85rem" }}>Type <strong className="mono">DELETE</strong> to confirm</label>
        <div className="row" style={{ marginTop: 6 }}>
          <input id="del-confirm" className="input mono" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="DELETE" autoComplete="off" />
          <button className="btn red sm" disabled={confirm !== "DELETE" || deleting} onClick={del}>{deleting ? "Deleting…" : "Delete forever"}</button>
        </div>
        {err && <p className="err">{err}</p>}
      </div>
    </div>
  );
}
