"use client";
import { NoteView } from "@/components/NoteView";
import { useEffect, useState } from "react";
import { getJSON } from "@/lib/getjson";
import { usePepper } from "./PepperProvider";
import { TipVotes, type Tip } from "./TipVotes";

export function PublicTips({ scope, refreshKey = 0 }: { scope: string; refreshKey?: number }) {
  const { signedIn } = usePepper();
  const [tips, setTips] = useState<Tip[] | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    let cancel = false;
    getJSON<{ notes: Tip[] }>(`/api/notes/public?scope=${encodeURIComponent(scope)}`)
      .then((d) => !cancel && setTips(d.notes.sort((a, b) => b.up - b.down - (a.up - a.down))))
      .catch(() => !cancel && setTips([]));
    return () => { cancel = true; };
  }, [scope, signedIn, refreshKey]);

  if (!signedIn || !tips || tips.length === 0) return null;
  return (
    <div className="tips">
      <button className="tips-toggle mono" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? "▾" : "▸"} {tips.length} classmate tip{tips.length > 1 ? "s" : ""} on this
      </button>
      {open && (
        <>
          <p className="tips-warn mono">Classmates' notes — subjective & unverified. Think for yourself.</p>
          <ul className="tips-list">
            {tips.map((t, i) => (
              <li key={t.id} className={`tip ${t.mine ? "mine" : ""}`} style={{ ["--r" as string]: `${((i * 37) % 5) - 2}deg` }}>
                <NoteView body={t.body} />
                <span className="tip-by hand">— {t.mine ? "you" : t.author}, {new Date(t.updatedAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
                <TipVotes tip={t} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
