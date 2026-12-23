"use client";
import { usePepper } from "../PepperProvider";
import { reflectionStats, weekStats } from "@/lib/progress";
import { OUTLINE } from "@/content/outline.gen";
import { shelfItem } from "@/content/shelf";

export function WeekProgress({ slug }: { slug: string }) {
  const { progress, notes, loaded } = usePepper();
  const w = OUTLINE[slug];
  if (!w) return null;
  const s = weekStats(w, progress);
  const r = reflectionStats(w, progress, notes);
  const pct = s.total ? s.pct : r.total ? r.done / r.total : 0;
  const rows = [
    { label: "Explainer", v: s.learnDone, t: s.learnTotal, c: "var(--yellow)" },
    { label: "Mini-quizzes", v: s.quizAnswered, t: s.quizTotal, c: "var(--pink)" },
    { label: "Practice paper", v: s.pqAnswered, t: s.pqTotal, c: "var(--green)" },
    ...(s.total ? [] : [{ label: "Reflections", v: r.done, t: r.total, c: "var(--blue)" }]),
  ].filter((x) => x.t > 0);
  return (
    <div className="wkprog">
      <div className="wkprog-top">
        <span className="eyebrow">{shelfItem(slug)?.kind === "ga" ? "Week clear" : "Cleared"}</span>
        <span className="pixel wkprog-pct">{loaded ? Math.round(pct * 100) : "--"}%</span>
      </div>
      {rows.map((r) => (
        <div key={r.label} className="wkprog-row">
          <span className="mono">{r.label}</span>
          <div className="hud-bar sm" style={{ ["--p" as string]: `${r.t ? (r.v / r.t) * 100 : 0}%`, ["--c" as string]: r.c }} />
          <span className="mono faint">{r.v}/{r.t}</span>
        </div>
      ))}
      {s.paper?.submittedAt && (
        <div className="mono wkprog-paper">Paper submitted · auto-graded {s.paper.autoScore}/{s.paper.autoMax}</div>
      )}
    </div>
  );
}
