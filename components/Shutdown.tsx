"use client";
import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { SHUTDOWN_DATE, SHUTDOWN_LABEL, SHUTDOWN_SHORT } from "@/lib/dates";
import { usePepper } from "./PepperProvider";
import { DownloadNotes } from "./DownloadNotes";

function useLeft() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  const s = Math.max(0, Math.floor((SHUTDOWN_DATE.getTime() - now) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60) };
}

/** The big notice on the home page. */
export function ShutdownBanner() {
  const left = useLeft();
  const { signedIn } = usePepper();
  return (
    <section className="wrap shutdown" aria-labelledby="shutdown-title" id="shutdown">
      <div className="shutdown-card">
        <div className="shutdown-main">
          <span className="pixel shutdown-kicker">⚠ SAVE DATA WILL BE ERASED</span>
          <h2 id="shutdown-title" className="display shutdown-title">Pepper closes on {SHUTDOWN_LABEL}</h2>
          <p>
            At that time the <strong>community board and every public tip</strong> are deleted, and then the <strong>whole site shuts down</strong>:
            every account, note, progress record and issue report is <strong>permanently deleted</strong>. Nothing is kept or archived.
          </p>
          <p className="shutdown-why">
            Why? Pepper exists for one thing, the end term on Sun 10 Jan 2027. After that its job is done, and the TDS course content changes next term anyway.
          </p>
          <div className="row" style={{ gap: 10 }}>
            {signedIn && <DownloadNotes className="btn yellow" />}
            <Link className={`btn ${signedIn ? "ghost on-dark" : "yellow"}`} href="/about#shutdown">Read the details</Link>
          </div>
        </div>
        <div className="shutdown-clock" aria-label={`Time left until Pepper closes: ${left ? `${left.d} days ${left.h} hours ${left.m} minutes` : "loading"}`}>
          <span className="mono shutdown-clock-lbl">CLOSING IN</span>
          <div className="shutdown-digits" suppressHydrationWarning>
            {[["d", left?.d], ["h", left?.h], ["m", left?.m]].map(([u, v]) => (
              <span key={u as string}><b className="pixel">{v ?? "--"}</b><i className="mono">{u}</i></span>
            ))}
          </div>
          <span className="mono shutdown-clock-lbl">{SHUTDOWN_SHORT}</span>
        </div>
      </div>
    </section>
  );
}

/** A short reminder for pages where people create data. */
export function ShutdownNote({ what = "everything" }: { what?: "notes" | "community" | "signin" | "everything" }) {
  const { signedIn } = usePepper();
  const text = {
    notes: <>All notes are <strong>permanently deleted</strong> when Pepper shuts down on <strong>{SHUTDOWN_LABEL}</strong>. Download a copy before then if you want to keep them.</>,
    community: <>This board and every public tip are <strong>deleted on {SHUTDOWN_LABEL}</strong>, when Pepper shuts down for good.</>,
    signin: <>Pepper shuts down on <strong>{SHUTDOWN_LABEL}</strong>, and every account, note and progress record is deleted then.</>,
    everything: <>Pepper shuts down on <strong>{SHUTDOWN_LABEL}</strong> and all data is permanently deleted.</>,
  }[what];
  return (
    <div className="shutdown-note" role="note">
      <span className="shutdown-note-icon" aria-hidden>⏻</span>
      <p>{text}</p>
      {what === "notes" && signedIn && <DownloadNotes className="btn sm ghost" />}
    </div>
  );
}
