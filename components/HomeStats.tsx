"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { usePepper } from "./PepperProvider";
import { computeAchievements, LEVELS } from "@/lib/progress";
import { OUTLINE } from "@/content/outline.gen";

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

/** Level and progress, just under the top bar. The two stay put together while the page scrolls. */
export function WelcomeStrip() {
  const { signedIn, loaded, online, every, progress, notes, community, xp, level } = usePepper();
  const path = usePathname();
  if (path === "/" || path === "/signin") return null;
  const ach = computeAchievements(progress, notes, Object.values(OUTLINE), community);
  const got = ach.filter((a) => a.unlocked).length;
  return (
    <div className="wstrip" aria-label="Your progress">
      <div className="wrap wstrip-inner">
        <Link href="/achievements" className="wstrip-heat" title={level.next ? `${level.next.xp - xp} XP to ${level.next.name}` : "Maximum heat"}>
          <span className="mono wstrip-lvl">LV {level.index + 1}/{LEVELS.length}</span>
          <strong className="wstrip-lname">{level.name}</strong>
          <span className="hud-bar sm wstrip-bar" style={{ ["--p" as string]: `${Math.round(level.pct * 100)}%`, ["--c" as string]: "var(--red)" }} />
          <span className="mono wstrip-xp">{xp} XP</span>
        </Link>
        <span className="wstrip-meta mono">
          {signedIn ? (
            <>
              {!online && <span className="wstrip-off" title="Pepper can't reach the server. Your changes are kept on this device and sent when it's back.">saving paused, retrying · </span>}
              {online && every > 0 && <span className="wstrip-every" title="Ana set it up this way because Pepper runs on a free plan with limited compute hours. Until then, your work is kept on this device.">saves every {every} min · </span>}
              <Link href="/notes">{Object.keys(notes).length} notes</Link>
              <span aria-hidden> · </span>
              <Link href="/achievements">★ {got}/{ach.length}</Link>
            </>
          ) : (
            <>
              <span className="wstrip-guest">{loaded && <>nothing is saved · </>}</span>
              {loaded && <Link href={`/signin?next=${encodeURIComponent(path)}`}>sign in to save<span className="wstrip-guest"> your progress</span></Link>}
            </>
          )}
        </span>
      </div>
    </div>
  );
}
