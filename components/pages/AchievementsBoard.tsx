"use client";
import { usePepper } from "../PepperProvider";
import { HeatMeter } from "../HomeStats";
import { computeAchievements, weekStats, LEVELS } from "@/lib/progress";
import { CONTENT, SHELF } from "@/content/registry";
import Link from "next/link";

export function AchievementsBoard() {
  const { progress, notes, loaded, xp } = usePepper();
  if (!loaded) return <p className="faint">Loading…</p>;
  const ach = computeAchievements(progress, notes, Object.values(CONTENT));
  const got = ach.filter((a) => a.unlocked).length;
  return (
    <div className="ach-page">
      <div className="grid-2">
        <div className="card hard"><HeatMeter /></div>
        <div className="card hard">
          <div className="eyebrow">Scoville ladder</div>
          <ol className="ladder">
            {LEVELS.map((l) => (
              <li key={l.name} className={xp >= l.xp ? "on" : ""}>
                <span className="pixel">{l.xp}</span><span>{l.name}</span><span className="faint mono">{l.shu}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <section className="section">
        <div className="section-title"><h2>Badges</h2><span className="boxed-title">{got}/{ach.length} unlocked</span></div>
        <div className="badges">
          {ach.map((a, i) => (
            <div key={a.id} className={`badge ${a.unlocked ? "on" : ""}`} style={{ ["--c" as string]: `var(--${a.color})`, ["--d" as string]: `${i * 40}ms` }}>
              <span className="badge-icon" aria-hidden>{a.unlocked ? a.icon : "🔒"}</span>
              <strong>{a.title}</strong>
              <span className="muted">{a.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-title"><h2>Save files</h2></div>
        <div className="saves">
          {SHELF.filter((s) => CONTENT[s.slug]).map((s) => {
            const st = weekStats(CONTENT[s.slug], progress);
            return (
              <Link key={s.slug} href={`/w/${s.slug}`} className="save card" style={{ ["--c" as string]: s.colors.bg }}>
                <span className="save-spine pixel" style={{ background: s.colors.spine, color: s.colors.spineText }}>{s.spineNumber}</span>
                <div className="save-body">
                  <strong>{s.title}</strong>
                  <div className="hud-bar sm" style={{ ["--p" as string]: `${st.pct * 100}%`, ["--c" as string]: "var(--green)" }} />
                  <span className="mono faint">
                    {st.learnTotal || st.pqTotal
                      ? <>explainer {st.learnDone}/{st.learnTotal} · quizzes {st.quizCorrect}/{st.quizTotal} · GA {st.gaDone}/{st.gaTotal} · paper {st.paper?.submittedAt ? `${st.paper.autoScore}/${st.paper.autoMax}` : "—"}</>
                      : st.gaTotal ? <>questions {st.gaDone}/{st.gaTotal}</> : <>notes only</>}
                  </span>
                </div>
                <span className="pixel save-pct">{Math.round(st.pct * 100)}%</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-title"><h2>How XP works</h2></div>
        <div className="xp-table">
          {[
            ["Explainer section understood", "+20"], ["Mini-quiz correct / attempted", "+10 / +2"], ["GA question reviewed", "+10"],
            ["Practice question answered", "+5"], ["Practice paper submitted", "+50, +5 per correct"], ["Note written / shared as tip", "+15 / +25"],
          ].map(([k, v]) => (
            <div key={k}><span>{k}</span><span className="pixel">{v}</span></div>
          ))}
        </div>
      </section>
    </div>
  );
}
