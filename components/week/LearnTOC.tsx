"use client";
import { useMemo } from "react";
import { usePepper } from "../PepperProvider";
import { useCurrentSection } from "./useCurrentSection";
import { K } from "@/lib/progress";

export function LearnTOC({ week, concepts, splits }: { week: string; concepts: { id: string; title: string; color: string; added?: boolean }[]; splits: number[] }) {
  const { progress } = usePepper();
  const ids = useMemo(() => concepts.map((c) => c.id), [concepts]);
  const current = useCurrentSection(ids);
  const isDone = (c: { id: string }) => !!progress[K.learn(week, c.id)]?.value?.done;
  const counted = concepts.filter((c) => !c.added || isDone(c)); // same rule as weekStats
  const done = counted.filter(isDone).length;
  const extra = concepts.length - counted.length;
  return (
    <nav className="toc" aria-label="Concepts on this page">
      <div className="eyebrow">This week</div>
      <div className="hud-bar sm" style={{ ["--p" as string]: `${(done / counted.length) * 100}%`, ["--c" as string]: "var(--yellow)", margin: "8px 0 4px" }} />
      <div className="mono faint" style={{ fontSize: ".66rem", marginBottom: 10 }}>{done}/{counted.length} got it{extra > 0 && ` · ${extra} GA extra${extra === 1 ? "" : "s"}`}</div>
      <ol>
        {concepts.map((c, i) => {
          const isDone = progress[K.learn(week, c.id)]?.value?.done;
          return (
            <li key={c.id} className={splits.includes(i) ? "toc-split" : undefined}>
              <a href={`#${c.id}`} className={`${current === c.id ? "cur" : ""} ${isDone ? "done" : ""}`} style={{ ["--c" as string]: `var(--${c.color})` }}>
                <span className="pixel toc-n">{String(i + 1).padStart(2, "0")}</span>
                <span>{c.title}</span>
                {isDone && <span className="toc-tick">✓</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
