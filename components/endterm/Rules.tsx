"use client";
import type { ETItem } from "@/content/endterm/types";
import { useBrokenKeyboard } from "../practice/BrokenKeyboard";
import { CELL_LABEL, isChoice, isWritten, type CellState, type Mode } from "./attempt";

export function Rules({ mode, qs, minutes }: { mode: Mode; qs: ETItem[]; minutes: number }) {
  const choice = qs.some(isChoice), written = qs.some(isWritten);
  const bk = useBrokenKeyboard();
  const exam = mode === "exam";
  return (
    <div className="xm-rules">
      <ol>
        {exam ? (
          <>
            <li>You have <strong>{minutes} minutes</strong>. The clock keeps running if you leave or refresh, and the paper submits itself at zero.</li>
            {choice && <li>{written ? "A pick" : "An answer"} counts only after <strong>Save & next</strong> or <strong>Mark for review & next</strong>. If you jump away without saving, your new pick is dropped.</li>}
            {written && <li>Whatever you type is kept, even if you jump away or time runs out.</li>}
            <li>Marked questions <strong>with</strong> an answer are scored. Marked ones without an answer aren’t.</li>
            <li>Leaving the tab is counted and shown in your own result. Nobody else sees it.</li>
          </>
        ) : (
          <>
            <li>No clock. Your answers are kept as you go.</li>
            {written && <li><strong>Get feedback</strong> comments on what you wrote. Improve it, then check it again, as often as you like.</li>}
            {choice && <li><strong>Check answer</strong> shows what’s right and why, with sources, and then locks that question.</li>}
            <li>Finish whenever you like to see your score and breakdown.</li>
          </>
        )}
        {written && <li><strong>Written</strong>: a plain text box with a word limit. When a question asks for letters, type just the letters: partly right lists earn part of the marks. You mark the open answers yourself at the end, with help.</li>}
        {choice && <li><strong>MCQ</strong>: one option is correct. <strong>MSQ</strong>: one or more are. Each right pick earns a share of the marks, but one wrong pick means zero.</li>}
        <li>No negative marking here. For the real exam, go by the official instructions.</li>
        <li>{bk.on ? <><strong>Broken keyboard is on:</strong> shortcuts are off, and you can type only with the on-screen keyboard.</> : <>{written && !choice ? "Shortcuts, outside the text box: " : "Shortcuts: "}{choice && <><kbd>A</kbd>–<kbd>E</kbd> pick, </>}<kbd>→</kbd> save & next, <kbd>←</kbd> previous, <kbd>M</kbd> mark & next.</>}</li>
      </ol>
      <div className="xm-legend">
        {(["unseen", "blank", "answered", "marked", "both"] as CellState[]).map((s) => <span key={s}><i className={`cell ${s}`} />{CELL_LABEL[s]}</span>)}
      </div>
    </div>
  );
}
