"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { usePepper } from "../PepperProvider";
import { ACHIEVEMENT_GROUPS, type Achievement } from "@/lib/progress";

const pct = (a: Achievement) => (a.need ? a.have / a.need : 0);
/** "3 / 10 quizzes", or just "Not yet" for things you either have or haven't done. */
const status = (a: Achievement) => {
  if (a.unlocked) return "Unlocked";
  if (a.need <= 1) return "Not yet";
  if (a.unit?.startsWith("%")) return `${a.have}${a.unit}, needs ${a.need}%`;
  return `${a.have} / ${a.need} ${a.unit ?? ""}`;
};

/** An investigator's corkboard: one row of pinned photos per theme, with red string joining up the ones you've cracked. */
export function EvidenceBoard({ list }: { list: Achievement[] }) {
  const { signedIn, user } = usePepper();
  const got = list.filter((a) => a.unlocked).length;
  const next = list.filter((a) => !a.unlocked).sort((a, b) => pct(b) - pct(a)).slice(0, 3);
  return (
    <section className="evidence" aria-labelledby="case-title">
      <header className="ev-head">
        <div className="ev-photo">
          <i className="ev-pin" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/red.webp" alt="" width={300} height={300} />
          <span className="ev-label">prime suspect</span>
        </div>
        <div className="ev-file">
          <i className="ev-pin blue" aria-hidden />
          <span className="eyebrow">Case file{signedIn && user?.name ? ` · ${user.name}` : ""}</span>
          <h2 id="case-title">{got} of {list.length} solved</h2>
          <div className="hud-bar" style={{ ["--p" as string]: `${(got / list.length) * 100}%`, ["--c" as string]: "var(--red)" }} />
          <p>Every photo says exactly how to unlock it. Solved ones turn colourful and get joined up with red string.</p>
        </div>
        {next.length > 0 && (
          <div className="ev-next">
            <i className="ev-pin green" aria-hidden />
            <strong>Closest to cracking</strong>
            <ul>
              {next.map((a) => <li key={a.id}><b>{a.title}</b><span>{status(a)}</span></li>)}
            </ul>
          </div>
        )}
      </header>
      {ACHIEVEMENT_GROUPS.map((g) => {
        const items = list.filter((a) => a.group === g.id);
        return (
          <section key={g.id} className="lead-row" aria-labelledby={`lead-${g.id}`}>
            <h3 id={`lead-${g.id}`} className="lead-title">
              <span className="lead-tape">{g.title}</span>
              <span className="lead-hint">{g.hint}</span>
              <span className="lead-count">{items.filter((a) => a.unlocked).length}/{items.length}</span>
            </h3>
            <Photos items={items} />
          </section>
        );
      })}
    </section>
  );
}

type Pt = { x: number; y: number };

function Photos({ items }: { items: Achievement[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [pins, setPins] = useState<{ at: Pt[]; w: number; h: number }>({ at: [], w: 0, h: 0 });

  // String runs from pin to pin, so it has to know where the pins ended up on this screen.
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setPins({
      w: el.offsetWidth, h: el.offsetHeight,
      at: [...el.querySelectorAll<HTMLElement>("li")].map((li) => ({ x: li.offsetLeft + li.offsetWidth / 2, y: li.offsetTop + 4 })),
    });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  /** A string that hangs a little between two pins. Each row has its own, so nothing cuts across a photo. */
  const string = (a: Pt, b: Pt, on: boolean) => {
    const sag = Math.min(on ? 34 : 22, (b.x - a.x) * 0.1);
    return a.y === b.y && <path key={`${on}-${a.x}-${a.y}`} d={`M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${a.y + sag} ${b.x} ${b.y}`} className={on ? "on" : ""} />;
  };
  const solved = pins.at.filter((_, i) => items[i]?.unlocked);
  const lines = [...pins.at.slice(1).map((b, i) => string(pins.at[i], b, false)), ...solved.slice(1).map((b, i) => string(solved[i], b, true))];

  return (
    <ul className="photos" ref={ref}>
      {items.map((a, i) => (
        <li key={a.id} className={`photo ${a.unlocked ? "on" : ""}`} style={{ ["--c" as string]: `var(--${a.color})`, ["--r" as string]: `${[-1, 0.8, -0.5, 1.1, -0.8][i % 5]}deg` }}>
          <div className="photo-pic"><span aria-hidden>{a.icon}</span>{a.unlocked && <em className="photo-stamp" aria-hidden>solved</em>}</div>
          <strong className="photo-name">{a.title}</strong>
          <p className="photo-how">{a.how}</p>
          <div className="photo-foot">
            {!a.unlocked && a.need > 1 && <div className="photo-bar" aria-hidden><i style={{ width: `${pct(a) * 100}%` }} /></div>}
            <span>{a.unlocked && <b aria-hidden>✓ </b>}{status(a)}</span>
          </div>
        </li>
      ))}
      <svg className="strings" width={pins.w} height={pins.h} aria-hidden>
        {lines}
        {pins.at.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="7" className={items[i]?.unlocked ? "on" : ""} />)}
      </svg>
    </ul>
  );
}
