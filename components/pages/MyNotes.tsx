"use client";
import { NoteView } from "@/components/NoteView";
import Link from "@/components/Link";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePepper } from "../PepperProvider";
import { describeScope } from "@/lib/scopes";
import { noteText } from "@/lib/richnote";
import { DownloadNotes, DownloadPdf } from "../DownloadNotes";

const GAP = 22;
/** Each card is as tall as its own note, and the next one goes wherever there's room first. */
function Pinboard({ count, children }: { count: number; children: React.ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const cards = [...(grid.current?.children ?? [])] as HTMLElement[];
    // The grid's rows are 1px high, so a card takes as many as it has pixels.
    const fit = (c: HTMLElement) => { c.style.gridRowEnd = `span ${c.offsetHeight + GAP}`; };
    cards.forEach(fit);
    const seen = new ResizeObserver((l) => l.forEach((e) => fit(e.target as HTMLElement)));
    cards.forEach((c) => seen.observe(c));
    return () => seen.disconnect();
  }, [children]);
  return <div ref={grid} className="notes-grid" style={{ ["--n" as string]: count }}>{children}</div>;
}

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
    return (<>
      <div className="empty-state sheet lined">
        <p className="hand" style={{ fontSize: "1.8rem" }}>No notes yet!</p>
        <p className="muted">Every week, explainer section and reflection has a ✎ note box. Whatever you write there shows up here.</p>
        <Link href="/shelf" className="btn yellow">Pick a week from the shelf →</Link>
      </div>
      <PdfPanel />
    </>);

  return (
    <div>
      <div className="notes-tools">
        <input className="input" placeholder="Search your notes…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" />
        <div className="tabs" role="tablist">
          {(["all", "private", "public"] as const).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        <a className="btn sm ghost" href="#pdf">⬇ PDF for printing</a>
      </div>
      {groups.length === 0 && <p className="faint">Nothing matches.</p>}
      {groups.map(([week, list]) => (
        <section key={week} className="notes-group">
          <h2 className="boxed-title">{week}</h2>
          <Pinboard count={list.length}>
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
          </Pinboard>
        </section>
      ))}
      <PdfPanel />
    </div>
  );
}

/** Notes on paper: the download, next to a sample so people can see what they'd get. */
function PdfPanel() {
  const { notes } = usePepper();
  const any = Object.keys(notes).length > 0;
  return (
    <section className="pdf-panel card hard" id="pdf" aria-labelledby="pdf-title">
      <div className="pdf-words">
        <span className="eyebrow">For printing</span>
        <h2 id="pdf-title">Your notes as a neat PDF</h2>
        <p>Every note you’ve written, sorted week by week, with a contents page and page numbers. A4, ready to print or keep on your phone.</p>
        <div className="row" style={{ gap: 8 }}>
          <DownloadPdf className="btn yellow" />
          <DownloadNotes className="btn ghost" label="Markdown" />
        </div>
        {!any && <p className="faint">The button wakes up once you’ve written your first note.</p>}
        <p className="faint">The more you write, the more it fills up. The sample uses placeholder text: <a href="/pdf/sample-notes.pdf" target="_blank" rel="noopener">open all 12 pages ↗</a></p>
      </div>
      <a className="pdf-pages" href="/pdf/sample-notes.pdf" target="_blank" rel="noopener" aria-label="Open the 12-page sample PDF, filled with lorem ipsum">
        {["Contents page", "Notes with lists, code and quotes", "More notes"].map((alt, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={alt} src={`/pdf/sample-${i + 1}.webp`} alt={`Sample: ${alt}`} width={761} height={1076} loading="lazy" />
        ))}
        <span className="pdf-tag">sample</span>
      </a>
    </section>
  );
}
