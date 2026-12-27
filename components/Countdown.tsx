"use client";
import { useEffect, useState } from "react";

import { ET_DATE, ET_OVER } from "@/lib/dates";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const pad = (n: number) => String(n).padStart(2, "0");

/** Each digit gets the same width: this font's 1 is narrow, and a ticking clock would shuffle about. */
export const Digits = ({ children }: { children: string }) => <>{[...children].map((c, i) => /[\d-]/.test(c) ? <i key={i} className="dg">{c}</i> : c)}</>;

export function useCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now === null ? null : { ...parts(ET_DATE.getTime() - now), today: now >= ET_DATE.getTime(), over: now >= ET_OVER };
}

export function Countdown() {
  const p = useCountdown();
  if (p?.over) return null;
  return (
    <a className="countdown" href="/shelf#endterm" title="End term: Sunday 10 January 2027 (in person)">
      <span className="dot" aria-hidden />
      <span className="lbl">END TERM</span>
      <span className="digits" suppressHydrationWarning>
        {p ? (p.today ? "TODAY!" : <>{p.d}D <span className="hms"><Digits>{`${pad(p.h)}:${pad(p.m)}`}</Digits><span className="secs">:<Digits>{pad(p.s)}</Digits></span></span></>) : <>--D <span className="hms">--:--<span className="secs">:--</span></span></>}
      </span>
    </a>
  );
}

export function BigCountdown() {
  const p = useCountdown();
  if (p?.over) return null;
  if (p?.today) return <div className="bigcd bigcd-today pixel">TODAY!</div>;
  const cells = p ? [["days", p.d], ["hrs", p.h], ["min", p.m], ["sec", p.s]] : [["days", "--"], ["hrs", "--"], ["min", "--"], ["sec", "--"]];
  return (
    <div className="bigcd" aria-label="Time left until the end term">
      {cells.map(([l, v]) => (
        <div key={l as string} className="bigcd-cell">
          <span className="pixel" suppressHydrationWarning><Digits>{typeof v === "number" ? pad(v) : String(v)}</Digits></span>
          <small>{l}</small>
        </div>
      ))}
    </div>
  );
}
