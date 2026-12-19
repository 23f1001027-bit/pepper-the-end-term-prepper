"use client";
import { usePepper } from "../PepperProvider";
import { weekStats } from "@/lib/progress";
import { CONTENT } from "@/content/registry";

export function WeekProgress({ slug }: { slug: string }) {
  const { progress, loaded } = usePepper();
  const wc = CONTENT[slug];
  if (!wc) return null;
  const s = weekStats(wc, progress);
  const rows = [
    { label: "Explainer", v: s.learnDone, t: s.learnTotal, c: "var(--yellow)" },
    { label: "Mini-quizzes", v: s.quizAnswered, t: s.quizTotal, c: "var(--pink)" },
    { label: "GA questions", v: s.gaDone, t: s.gaTotal, c: "var(--blue)" },
    { label: "Practice paper", v: s.pqAnswered, t: s.pqTotal, c: "var(--green)" },
  ];
  return (
    <div className="wkprog">
      <div className="wkprog-top">
        <span className="eyebrow">Week clear</span>
        <span className="pixel wkprog-pct">{loaded ? Math.round(s.pct * 100) : "--"}%</span>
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
