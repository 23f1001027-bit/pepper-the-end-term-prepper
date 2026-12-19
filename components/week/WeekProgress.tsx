"use client";
import { usePepper } from "../PepperProvider";
import { weekStats } from "@/lib/progress";
import { CONTENT, shelfItem } from "@/content/registry";

export function WeekProgress({ slug }: { slug: string }) {
  const { progress, loaded } = usePepper();
  const wc = CONTENT[slug];
  if (!wc) return null;
  const s = weekStats(wc, progress);
  const kind = shelfItem(slug)?.kind;
  const gaSoon = kind === "ga" && s.gaTotal === 0 && s.learnTotal > 0;
  const rows = [
    { label: "Explainer", v: s.learnDone, t: s.learnTotal, c: "var(--yellow)" },
    { label: "Mini-quizzes", v: s.quizAnswered, t: s.quizTotal, c: "var(--pink)" },
    { label: shelfItem(slug)?.kind === "ga" ? "GA questions" : "Questions", v: s.gaDone, t: s.gaTotal, c: "var(--blue)" },
    { label: "Practice paper", v: s.pqAnswered, t: s.pqTotal, c: "var(--green)" },
  ].filter((r) => r.t > 0 || (r.label.endsWith("uestions")));
  return (
    <div className="wkprog">
      <div className="wkprog-top">
        <span className="eyebrow">{shelfItem(slug)?.kind === "ga" ? "Week clear" : "Cleared"}</span>
        <span className="pixel wkprog-pct">{loaded ? Math.round(s.pct * 100) : "--"}%</span>
      </div>
      {rows.map((r) => (
        <div key={r.label} className="wkprog-row">
          <span className="mono">{r.label}</span>
          <div className="hud-bar sm" style={{ ["--p" as string]: `${r.t ? (r.v / r.t) * 100 : 0}%`, ["--c" as string]: r.c }} />
          <span className="mono faint">{gaSoon && r.label === "GA questions" ? "soon" : `${r.v}/${r.t}`}</span>
        </div>
      ))}
      {s.paper?.submittedAt && (
        <div className="mono wkprog-paper">Paper submitted · auto-graded {s.paper.autoScore}/{s.paper.autoMax}</div>
      )}
    </div>
  );
}
