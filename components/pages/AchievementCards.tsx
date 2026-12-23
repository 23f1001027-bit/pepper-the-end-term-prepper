"use client";
import { usePepper } from "../PepperProvider";
import type { Achievement } from "@/lib/progress";
import { AchievementArt } from "./AchievementArt";

/** "3 / 10 quizzes", or just "Not yet" for things you either have or haven't done. */
const status = (a: Achievement) => {
  if (a.unlocked) return "Unlocked";
  if (a.need <= 1) return "Not yet";
  if (a.unit?.startsWith("%")) return `${a.have}${a.unit}, needs ${a.need}%`;
  return `${a.have} / ${a.need} ${a.unit ?? ""}`;
};

/** How far card i leans when `per` cards share a row: the row is held like a hand of cards. x runs from -1 to 1. */
const lean = (i: number, per: number, total: number) => {
  const inRow = Math.min(per, total - Math.floor(i / per) * per);
  return inRow < 2 ? 0 : ((i % per) / (inRow - 1)) * 2 - 1;
};

/** Every achievement as a card, dealt out in rows. Ones you have are printed in full; the rest are still faint. */
export function AchievementCards({ list }: { list: Achievement[] }) {
  const { user } = usePepper();
  const got = list.filter((a) => a.unlocked).length;
  return (
    <section aria-labelledby="deck-title">
      <div className="deck-head">
        <h2 id="deck-title">{user?.name ? `${user.name} has ` : ""}{got} of {list.length} unlocked</h2>
        <div className="hud-bar" style={{ ["--p" as string]: `${(got / list.length) * 100}%`, ["--c" as string]: "var(--red)" }} />
      </div>
      <ol className="deck">
        {list.map((a, i) => (
          <li key={a.id} className={`acard ${a.unlocked ? "on" : ""}`} style={Object.fromEntries([6, 4, 3, 2].map((per) => [`--x${per}`, lean(i, per, list.length).toFixed(2)])) as React.CSSProperties}>
            <span className="acard-no" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
            {a.unlocked && <svg className="acard-tick" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="11" /><path d="M7 12.5l3.5 3.5L17 9" /></svg>}
            <AchievementArt id={a.id} i={i} />
            <strong>{a.title}</strong>
            <p>{a.how}</p>
            <div className="acard-foot">
              {!a.unlocked && a.need > 1 && <i aria-hidden><b style={{ width: `${(a.have / a.need) * 100}%` }} /></i>}
              <span>{status(a)}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
