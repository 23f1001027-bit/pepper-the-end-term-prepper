"use client";
import { usePepper } from "../PepperProvider";

export function MarkDone({ pkey, label = "Mark as understood", doneLabel = "Understood ✓", field = "done" }: { pkey: string; label?: string; doneLabel?: string; field?: "done" | "reviewed" }) {
  const { progress, setProgress, clearProgress } = usePepper();
  const done = !!progress[pkey]?.value?.[field];
  return done ? (
    <button className="btn green sm" onClick={() => clearProgress({ keys: [pkey] })} title="Click to undo">{doneLabel}</button>
  ) : (
    <button className="btn sm" onClick={() => setProgress(pkey, { [field]: true })}>{label}</button>
  );
}
