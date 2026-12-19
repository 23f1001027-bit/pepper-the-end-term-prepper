"use client";
import Link from "next/link";
import { usePepper } from "./PepperProvider";
import { computeAchievements, LEVELS } from "@/lib/progress";
import { CONTENT } from "@/content/registry";

export function HeatMeter({ compact = false }: { compact?: boolean }) {
  const { xp, level } = usePepper();
  return (
    <div className={`heat ${compact ? "compact" : ""}`}>
      <div className="heat-top">
        <span className="eyebrow">Heat level {level.index + 1}/{LEVELS.length}</span>
        <span className="mono heat-xp">{xp} XP</span>
      </div>
      <div className="heat-name display">{level.name}</div>
      <div className="hud-bar" style={{ ["--p" as string]: `${Math.round(level.pct * 100)}%`, ["--c" as string]: "var(--red)" }} />
      <div className="mono faint heat-next">
        {level.next ? `${level.next.xp - xp} XP to ${level.next.name}` : "Maximum heat. Respect."} · {level.shu}
      </div>
    </div>
  );
}

export function HomeStats() {
  const { signedIn, loaded, progress, notes, user } = usePepper();
  const ach = computeAchievements(progress, notes, Object.values(CONTENT));
  const got = ach.filter((a) => a.unlocked);
  return (
    <section className="wrap home-stats rise d2" aria-label="Your progress">
      <div className="card hard home-stats-grid">
        <div>
          <div className="eyebrow">{signedIn ? "Welcome back" : "Playing as a guest"}</div>
          <div className="hand" style={{ fontSize: "2rem", lineHeight: 1.1 }}>{!loaded ? "loading…" : signedIn ? `hey ${user?.name?.split(" ")[0] ?? "there"} 👋` : "hey there 👋"}</div>
          {signedIn ? (
            <p className="muted" style={{ margin: "6px 0 0", fontSize: ".9rem" }}>{Object.keys(notes).length} notes · {got.length}/{ach.length} achievements</p>
          ) : (
            <p className="muted" style={{ margin: "6px 0 0", fontSize: ".9rem" }}>
              Your progress is kept in this browser only. <Link href="/signin">Sign in</Link> to write notes, see classmates’ tips and keep progress across devices.
            </p>
          )}
        </div>
        <HeatMeter />
        <div className="badges-mini">
          {ach.slice(0, 8).map((a) => (
            <span key={a.id} className={`badge-mini ${a.unlocked ? "on" : ""}`} title={`${a.title} — ${a.desc}`}>{a.icon}</span>
          ))}
          <Link href="/achievements" className="linkbtn" style={{ gridColumn: "1 / -1" }}>All achievements →</Link>
        </div>
      </div>
    </section>
  );
}
