"use client";
import type { ReactNode } from "react";

/** A labelled on/off switch, shared by the Week 3 interactives. */
export function Toggle({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={on} onChange={() => set(!on)} />
      <span className="switch-ui" aria-hidden />
      <span style={{ fontSize: ".84rem" }}>{children}</span>
    </label>
  );
}

/** A row of pill buttons where exactly one is chosen. */
export function Pick<T extends string | number>({ value, set, options, mono }: {
  value: T; set: (v: T) => void; options: readonly { id: T; label: ReactNode }[]; mono?: boolean;
}) {
  return (
    <div className="scenarios">
      {options.map((o) => (
        <button key={String(o.id)} type="button" className={`scenario ${mono ? "mono" : ""} ${value === o.id ? "on" : ""}`}
          onClick={() => set(o.id)} aria-pressed={value === o.id}>{o.label}</button>
      ))}
    </div>
  );
}
