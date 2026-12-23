"use client";
import { MINUTES } from "@/content/endterm/meta";
import { useBrokenKeyboard } from "../practice/BrokenKeyboard";
import { CELL_LABEL, type CellState, type Mode } from "./attempt";

export function Rules({ mode }: { mode: Mode }) {
  const bk = useBrokenKeyboard();
  const exam = mode === "exam";
  return (
    <div className="xm-rules">
      <ol>
        {exam ? (
          <>
            <li>You have <strong>{MINUTES} minutes</strong>. The clock keeps running if you leave or refresh, and the paper submits itself at zero.</li>
            <li>An answer counts only after <strong>Save & next</strong> or <strong>Mark for review & next</strong>. If you jump away without saving, your new pick is dropped.</li>
            <li>Marked questions <strong>with</strong> an answer are scored. Marked ones without an answer aren’t.</li>
            <li>Leaving the tab is counted and shown in your own result. Nobody else sees it.</li>
          </>
        ) : (
          <>
            <li>No clock. Your picks are kept as you go.</li>
            <li><strong>Check answer</strong> shows what’s right and why, with sources, and then locks that question.</li>
            <li>Finish whenever you like to see your score and breakdown.</li>
          </>
        )}
        <li><strong>MCQ</strong>: one option is correct. <strong>MSQ</strong>: one or more are, and you get marks only for the exact set.</li>
        <li>No negative marking here. For the real exam, go by the official instructions.</li>
        <li>{bk.on ? <><strong>Broken keyboard is on:</strong> shortcuts are off, and the rough sheet takes only the on-screen keyboard.</> : <>Shortcuts: <kbd>A</kbd>–<kbd>E</kbd> pick, <kbd>→</kbd> save & next, <kbd>←</kbd> previous, <kbd>M</kbd> mark & next.</>}</li>
      </ol>
      <div className="xm-legend">
        {(["unseen", "blank", "answered", "marked", "both"] as CellState[]).map((s) => <span key={s}><i className={`cell ${s}`} />{CELL_LABEL[s]}</span>)}
      </div>
    </div>
  );
}
