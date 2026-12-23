"use client";
import { NoteView } from "@/components/NoteView";
import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { describeScope } from "@/lib/scopes";
import { SHELF, itemName } from "@/content/shelf";
import { OUTLINE } from "@/content/outline.gen";

type Tip = { scope: string; body: string; author: string; updatedAt: string; mine: boolean };

export function CommunityFeed() {
  const weeks = SHELF.filter((s) => OUTLINE[s.slug]);
  const [week, setWeek] = useState<string>("");
  const [tips, setTips] = useState<Tip[] | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let cancel = false;
    setTips(null);
    fetch(`/api/notes/public?limit=150${week ? `&prefix=${encodeURIComponent(week)}` : ""}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => !cancel && setTips(d.notes ?? []))
      .catch(() => !cancel && setErr(true));
    return () => { cancel = true; };
  }, [week]);

  return (
    <div>
      <div className="tabs" role="tablist" style={{ marginBottom: 20 }}>
        <button role="tab" aria-selected={week === ""} className={week === "" ? "on" : ""} onClick={() => setWeek("")}>All</button>
        {weeks.map((w) => (
          <button key={w.slug} role="tab" aria-selected={week === w.slug} className={week === w.slug ? "on" : ""} onClick={() => setWeek(w.slug)}>
            {itemName(w)}
          </button>
        ))}
      </div>
      {err && <p className="faint">Couldn’t load tips right now.</p>}
      {!tips && !err && <p className="faint">Loading tips…</p>}
      {tips && tips.length === 0 && (
        <div className="empty-state sheet lined">
          <p className="hand" style={{ fontSize: "1.8rem" }}>The board’s empty — be the first!</p>
          <p className="muted">Write a note on any question in Reflections, then flip the switch to “share as tip”.</p>
        </div>
      )}
      {tips && tips.length > 0 && (
        <div className="board">
          {tips.map((t, i) => {
            const d = describeScope(t.scope);
            return (
              <article key={t.scope + t.updatedAt + i} className={`board-tip c${i % 6} ${t.mine ? "mine" : ""}`} style={{ ["--r" as string]: `${((i * 37) % 7) - 3}deg` }}>
                <span className="pin" aria-hidden />
                <Link href={d.href} className="board-where mono">{d.label}</Link>
                <NoteView body={t.body} />
                <span className="hand board-by">— {t.mine ? "you" : t.author}</span>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
