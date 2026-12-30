"use client";
import { useState } from "react";
import { signOutAction } from "@/app/actions";
import { archived } from "@/lib/dates";
import { usePepper } from "../PepperProvider";
import { HeatMeter } from "../HomeStats";
import { DownloadNotes, DownloadPdf, saveFile } from "../DownloadNotes";
import { ReplayTour } from "../Tour";
import { placeKey } from "@/lib/place";

export function ProfilePanel({ email }: { email: string }) {
  const { user, forget, leave, saveNow, notes, progress } = usePepper();
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // The file comes from the account, so anything still waiting on this device has to get there first.
  const [packing, setPacking] = useState(false);
  const download = async () => {
    if (archived) return saveFile(new Blob([JSON.stringify({ note: "Made-up sample data from the archived site.", user, notes, progress }, null, 2)], { type: "application/json" }), "pepper-my-data.json");
    setPacking(true);
    await saveNow().catch(() => {});
    setPacking(false);
    window.location.assign("/api/account/export");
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
    if (user) localStorage.removeItem(placeKey(user.email));
    forget();
    await signOutAction();
    window.location.assign("/?deleted=1");
  };

  return (
    <div className="profile grid-2">
      <div className="card hard">
        <div className="eyebrow">Display name</div>
        <p className="name-big" style={{ margin: "8px 0" }}>{user?.name ?? "Not picked yet"}</p>
        <p className="faint" style={{ fontSize: ".85rem" }}>Shown at the top right and on any note you share as a tip. It’s yours alone, and it can’t be changed.</p>
        <div className="eyebrow" style={{ marginTop: 18 }}>Signed in as</div>
        <p className="mono">{email}</p>
        <div className="row" style={{ marginTop: 12 }}>
          {!archived && <button className="btn ghost sm" onClick={leave}>Sign out</button>}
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
        <p className="faint" style={{ fontSize: ".85rem" }}>No profile photo, no tracking cookies. Visits are only counted anonymously, never linked to you. The Broken Keyboard and theme preferences live only in this browser.</p>
        <div className="row" style={{ gap: 8 }}>
          <DownloadPdf label="Download my notes (PDF)" />
          <DownloadNotes />
          <button type="button" className="btn ghost sm" disabled={packing} onClick={download}>{packing ? "Getting it ready…" : "Download all my data (JSON)"}</button>
        </div>
      </div>

      <div className="card danger-zone">
        <div className="eyebrow" style={{ color: "var(--red)" }}>Danger zone</div>
        <h3 style={{ margin: "6px 0" }}>Delete my account</h3>
        <p className="muted">Permanently deletes your email, name, every note (including public tips) and all progress and votes. This cannot be undone.</p>
        <label className="faint" htmlFor="del-confirm" style={{ fontSize: ".85rem" }}>Type <strong className="mono">DELETE</strong> to confirm</label>
        <div className="row" style={{ marginTop: 6 }}>
          <input id="del-confirm" className="input mono" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="DELETE" autoComplete="off" />
          <button className="btn red sm" disabled={archived || confirm !== "DELETE" || deleting} onClick={del}>{deleting ? "Deleting…" : "Delete forever"}</button>
        </div>
        {archived && <p className="faint" style={{ fontSize: ".85rem" }}>Switched off in the archive. There’s no real account here to delete.</p>}
        {err && <p className="err">{err}</p>}
      </div>
    </div>
  );
}
