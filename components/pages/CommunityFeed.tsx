"use client";
import { NoteView } from "@/components/NoteView";
import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { TipVotes, type Tip } from "@/components/TipVotes";
import { fetchTips, useOwnTips } from "@/lib/usetips";
import { describeScope } from "@/lib/scopes";
import { SHELF, itemName } from "@/content/shelf";
import { OUTLINE } from "@/content/outline.gen";

export function CommunityFeed() {
  const weeks = SHELF.filter((s) => OUTLINE[s.slug]);
  const [week, setWeek] = useState<string>("");
  const [got, setTips] = useState<Tip[] | null>(null);
  const tips = useOwnTips(got, (s) => s.startsWith(week));
  const [err, setErr] = useState(false);
  const [asked, setAsked] = useState(0);
  const [sort, setSort] = useState<"new" | "top">("new");
  useEffect(() => {
    let cancel = false;
    setTips(null);
    setErr(false);
    fetchTips(`limit=150${week ? `&prefix=${encodeURIComponent(week)}` : ""}`)
      .then((d) => !cancel && setTips(d))
      .catch(() => !cancel && setErr(true));
    return () => { cancel = true; };
  }, [week, asked]);

  // Ranked by the totals as they loaded, so voting doesn't make cards jump around.
  const shown = tips && (sort === "top" ? [...tips].sort((a, b) => b.up - b.down - (a.up - a.down)) : tips);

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
      {tips && tips.length > 1 && (
        <div className="tabs tip-sort" role="group" aria-label="Order">
          <button aria-pressed={sort === "new"} className={sort === "new" ? "on" : ""} onClick={() => setSort("new")}>Newest</button>
          <button aria-pressed={sort === "top"} className={sort === "top" ? "on" : ""} onClick={() => setSort("top")}>Most helpful</button>
        </div>
      )}
      {err && <p className="faint">Couldn’t load tips right now. <button type="button" className="linklike" onClick={() => setAsked((n) => n + 1)}>Try again</button></p>}
      {!tips && !err && <p className="faint">Loading tips…</p>}
      {tips && tips.length === 0 && (
        <div className="empty-state sheet lined">
          <p className="hand" style={{ fontSize: "1.8rem" }}>The board’s empty — be the first!</p>
          <p className="muted">Write a note on any question in Reflections, then flip the switch to “share as tip”.</p>
        </div>
      )}
      {shown && shown.length > 0 && (
        <div className="board">
          {shown.map((t, i) => {
            const d = describeScope(t.scope);
            return (
              <article key={t.id} className={`board-tip c${i % 6} ${t.mine ? "mine" : ""}`} style={{ ["--r" as string]: `${((i * 37) % 7) - 3}deg` }}>
                <span className="pin" aria-hidden />
                <Link href={d.href} className="board-where mono">{d.label}</Link>
                <NoteView body={t.body} />
                <div className="board-foot"><span className="hand board-by">— {t.mine ? "you" : t.author}</span><TipVotes tip={t} /></div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
