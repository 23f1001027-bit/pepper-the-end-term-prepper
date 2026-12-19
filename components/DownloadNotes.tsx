"use client";
import { usePepper } from "./PepperProvider";
import { describeScope } from "@/lib/scopes";
import { noteMarkdown } from "@/lib/richnote";

/** Saves all of your notes as one Markdown file — built in the browser from what's already loaded. */
export function DownloadNotes({ className = "btn sm ghost", label = "Download my notes (.md)" }: { className?: string; label?: string }) {
  const { notes, loaded, toast } = usePepper();
  const count = Object.keys(notes).length;
  const go = () => {
    if (!count) return toast("You don't have any notes yet.", "✎");
    const rows = Object.entries(notes)
      .map(([scope, n]) => ({ scope, ...n, d: describeScope(scope) }))
      .sort((a, b) => a.scope.localeCompare(b.scope, undefined, { numeric: true }));
    const parts = ["# My Pepper notes", "", `Downloaded ${new Date().toLocaleString()}`, ""];
    let week = "";
    for (const r of rows) {
      if (r.d.week !== week) {
        week = r.d.week;
        parts.push(`## ${week}`, "");
      }
      parts.push(`### ${r.d.label}${r.isPublic ? " (shared as a tip)" : ""}`, "", noteMarkdown(r.body), "");
    }
    const blob = new Blob([parts.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pepper-notes.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <button type="button" className={className} onClick={go} disabled={!loaded}>
      ⬇ {label}{count ? ` · ${count}` : ""}
    </button>
  );
}
