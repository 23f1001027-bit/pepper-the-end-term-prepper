"use client";
import { useEffect, useState } from "react";

import { ET_DATE } from "@/lib/dates";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const pad = (n: number) => String(n).padStart(2, "0");

export function useCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now === null ? null : parts(ET_DATE.getTime() - now);
}

export function Countdown() {
  const p = useCountdown();
  const done = p && p.d + p.h + p.m + p.s === 0;
  return (
    <a className="countdown" href="/shelf#endterm" title="End term: Sunday 10 January 2027 (in person)">
      <span className="dot" aria-hidden />
      <span className="lbl">END TERM</span>
      <span className="digits" suppressHydrationWarning>
        {p ? (done ? "TODAY!" : <>{p.d}D <span className="hms">{pad(p.h)}:{pad(p.m)}<span className="secs">:{pad(p.s)}</span></span></>) : <>--D <span className="hms">--:--<span className="secs">:--</span></span></>}
      </span>
    </a>
  );
}

export function BigCountdown() {
  const p = useCountdown();
  const cells = p ? [["days", p.d], ["hrs", p.h], ["min", p.m], ["sec", p.s]] : [["days", "--"], ["hrs", "--"], ["min", "--"], ["sec", "--"]];
  return (
    <div className="bigcd" aria-label="Time left until the end term">
      {cells.map(([l, v]) => (
        <div key={l as string} className="bigcd-cell">
          <span className="pixel" suppressHydrationWarning>{typeof v === "number" ? pad(v) : v}</span>
          <small>{l}</small>
        </div>
      ))}
    </div>
  );
}
