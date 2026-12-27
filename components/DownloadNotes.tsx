"use client";
import { useState } from "react";
import { usePepper } from "./PepperProvider";
import { notesInOrder } from "@/lib/notelist";
import { noteMarkdown } from "@/lib/richnote";

export function saveFile(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
}

/** Saves your notes as a PDF for printing. It's put together in your browser; the PDF code and fonts load on first use. */
export function DownloadPdf({ className = "btn sm yellow", label = "Download as PDF" }: { className?: string; label?: string }) {
  const { notes, loaded, user, toast } = usePepper();
  const [busy, setBusy] = useState(false);
  const count = Object.keys(notes).length;
  const go = async () => {
    if (!count) return toast("You don't have any notes yet.", "✎");
    setBusy(true);
    try {
      const { makeNotesPdf } = await import("@/lib/makepdf");
      const date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      const list = notesInOrder(notes).map((n) => ({ week: n.d.week, label: n.d.label, body: n.body, shared: n.isPublic }));
      saveFile(await makeNotesPdf({ notes: list, name: user?.name ?? undefined, date }), "pepper-notes.pdf");
      toast("Your PDF is ready. Check your downloads.", "✓");
    } catch (e) {
      console.error(e);
      toast("Couldn't make the PDF. Check your connection and try again.", "⚠️");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" className={className} onClick={go} disabled={!loaded || busy || !count} aria-busy={busy}>
      ⬇ {busy ? "Making your PDF…" : label}{!busy && count ? ` · ${count}` : ""}
    </button>
  );
}

/** Saves all of your notes as one Markdown file — built in the browser from what's already loaded. */
export function DownloadNotes({ className = "btn sm ghost", label = "Download my notes (.md)" }: { className?: string; label?: string }) {
  const { notes, loaded, toast } = usePepper();
  const count = Object.keys(notes).length;
  const go = () => {
    if (!count) return toast("You don't have any notes yet.", "✎");
    const rows = notesInOrder(notes);
    const parts = ["# My Pepper notes", "", `Downloaded ${new Date().toLocaleString()}`, ""];
    let week = "";
    for (const r of rows) {
      if (r.d.week !== week) {
        week = r.d.week;
        parts.push(`## ${week}`, "");
      }
      parts.push(`### ${r.d.label}${r.isPublic ? " (shared as a tip)" : ""}`, "", noteMarkdown(r.body), "");
    }
    saveFile(new Blob([parts.join("\n")], { type: "text/markdown;charset=utf-8" }), "pepper-notes.md");
  };
  return (
    <button type="button" className={className} onClick={go} disabled={!loaded}>
      ⬇ {label}{count ? ` · ${count}` : ""}
    </button>
  );
}
