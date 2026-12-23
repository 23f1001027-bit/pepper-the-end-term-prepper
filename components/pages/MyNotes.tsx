"use client";
import { NoteView } from "@/components/NoteView";
import Link from "@/components/Link";
import { useMemo, useState } from "react";
import { usePepper } from "../PepperProvider";
import { describeScope } from "@/lib/scopes";
import { noteText } from "@/lib/richnote";

export function MyNotes() {
  const { notes, loaded, deleteNote, saveNote } = usePepper();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "public" | "private">("all");
  const [confirm, setConfirm] = useState<string | null>(null);

  const groups = useMemo(() => {
    const list = Object.entries(notes)
      .map(([scope, n]) => ({ scope, ...n, d: describeScope(scope) }))
      .filter((n) => (filter === "all" ? true : filter === "public" ? n.isPublic : !n.isPublic))
      .filter((n) => !q.trim() || (noteText(n.body) + " " + n.d.label).toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const m = new Map<string, typeof list>();
    for (const n of list) m.set(n.d.week, [...(m.get(n.d.week) ?? []), n]);
    return [...m.entries()];
  }, [notes, q, filter]);

  if (!loaded) return <p className="faint">Loading your notes…</p>;
  const total = Object.keys(notes).length;

  if (!total)
    return (
      <div className="empty-state sheet lined">
        <p className="hand" style={{ fontSize: "1.8rem" }}>No notes yet!</p>
        <p className="muted">Every week, explainer section and reflection has a ✎ note box. Whatever you write there shows up here.</p>
        <Link href="/shelf" className="btn yellow">Pick a week from the shelf →</Link>
      </div>
    );

  return (
    <div>
      <div className="notes-tools">
        <input className="input" placeholder="Search your notes…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" />
        <div className="tabs" role="tablist">
          {(["all", "private", "public"] as const).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>
      {groups.length === 0 && <p className="faint">Nothing matches.</p>}
      {groups.map(([week, list]) => (
        <section key={week} className="notes-group">
          <h2 className="boxed-title">{week}</h2>
          <div className="notes-grid">
            {list.map((n, i) => (
              <article key={n.scope} className={`note-card ${n.isPublic ? "public" : ""}`} style={{ ["--r" as string]: `${((i * 53) % 5 - 2) * 0.4}deg` }}>
                <span className="tape tc" />
                <header>
                  <Link href={n.d.href} className="note-where">{n.d.label} →</Link>
                  <span className={`tag sm ${n.isPublic ? "green" : "outline"}`}>{n.isPublic ? "public tip" : "private"}</span>
                </header>
                <NoteView body={n.body} className="note-body" />
                <footer className="mono faint">
                  <span>{new Date(n.updatedAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  <span className="spacer" />
                  <button className="linkbtn" onClick={() => saveNote(n.scope, n.body, !n.isPublic)}>{n.isPublic ? "make private" : "share as tip"}</button>
                  {confirm === n.scope ? (
                    <>
                      <button className="linkbtn danger" onClick={() => { deleteNote(n.scope); setConfirm(null); }}>confirm delete</button>
                      <button className="linkbtn" onClick={() => setConfirm(null)}>cancel</button>
                    </>
                  ) : (
                    <button className="linkbtn danger" onClick={() => setConfirm(n.scope)}>delete</button>
                  )}
                </footer>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
