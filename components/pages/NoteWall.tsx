"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { usePepper } from "../PepperProvider";
import { ACHIEVEMENT_GROUPS, type Achievement } from "@/lib/progress";

const pct = (a: Achievement) => (a.need ? a.have / a.need : 0);
/** "3 / 10 quizzes", or just "Not yet" for things you either have or haven't done. */
const status = (a: Achievement) => {
  if (a.unlocked) return "Got it!";
  if (a.need <= 1) return "Not yet";
  if (a.unit?.startsWith("%")) return `${a.have}${a.unit}, needs ${a.need}%`;
  return `${a.have} / ${a.need} ${a.unit ?? ""}`;
};

const PAPER = ["lined", "graph", "sticky", "plain", "legal", "index", "sticky pink", "lined", "kraft", "graph", "sticky blue"];
const TILT = [-1.6, 1.2, -0.7, 1.9, -1.3, 0.8, -2, 1.5];
/** What's scrawled in the gap at the end of a row. */
const SCRAWL: Record<string, string> = { start: "it all connects!!", practice: "drink water", community: "ask everyone" };
const LOOKS = ["lined", "plain", "graph", "plain", "legal", "lined", "plain", "graph", "sticky", "plain", "kraft"];
const SCRIBBLES = ["why??", "read this again", "WHAT", "so much coffee", "aha!", "?!?!", "ask someone", "one more page", "yes. YES.", "no wait", "focus!!"];
/** Loose sheets papering the whole wall behind everything. The scatter is worked out from the index, so it's the same on every visit. */
const SHEETS = Array.from({ length: 96 }, (_, i) => {
  const jig = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    x: ((i % 6) * 17.5 - 5 + jig(1) * 9).toFixed(1), y: (Math.floor(i / 6) * 6.4 - 2 + jig(2) * 3.4).toFixed(1),
    w: Math.round(170 + jig(3) * 110), h: Math.round(150 + jig(4) * 110), r: ((jig(5) - 0.5) * 26).toFixed(1),
    look: LOOKS[i % LOOKS.length], ring: i % 5 === 2, text: i % 4 === 1 ? SCRIBBLES[((i - 1) / 4) % SCRIBBLES.length] : null,
  };
});

/** A wall of frantic notes. The mess stays behind; every achievement sits on its own readable scrap of paper. */
export function NoteWall({ list }: { list: Achievement[] }) {
  const { user } = usePepper();
  const got = list.filter((a) => a.unlocked).length;
  const next = list.filter((a) => !a.unlocked).sort((a, b) => pct(b) - pct(a)).slice(0, 3);
  let n = 0;
  return (
    <section className="wall" aria-labelledby="wall-title">
      <div className="wall-sheets" aria-hidden>
        {SHEETS.map((p, i) => (
          <i key={i} className={`paper ${p.look} ${p.ring ? "ring" : ""}`} style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.w, height: p.h, rotate: `${p.r}deg` }}>{p.text && <span>{p.text}</span>}</i>
        ))}
      </div>
      <Marker list={list} />

      <header className="wall-head">
        <div className="wall-word" aria-hidden>
          <span className="word">Pepper</span>
          <svg viewBox="0 0 300 130" preserveAspectRatio="none">
            <path d="M22 72C12 26 92 6 168 9c78 3 124 28 118 62-6 36-84 52-154 48C62 115 14 100 26 58c8-26 60-42 116-46" />
          </svg>
          <em>it&apos;s ALL connected</em>
        </div>
        <div className="wall-count paper lined">
          <i className="tape-bit" aria-hidden />
          <span className="eyebrow">{user?.name ? `${user.name}’s notes so far` : "Your notes so far"}</span>
          <h2 id="wall-title"><b>{got}</b> of {list.length} figured out</h2>
          <div className="hud-bar" style={{ ["--p" as string]: `${(got / list.length) * 100}%`, ["--c" as string]: "var(--red)" }} />
          <p>Each scrap of paper says how to unlock it. The ones you’ve got are circled in red.</p>
        </div>
        {next.length > 0 && (
          <div className="wall-next paper sticky">
            <strong className="scrawl">so close!!</strong>
            <ul>{next.map((a) => <li key={a.id}><b>{a.title}</b><span>{status(a)}</span></li>)}</ul>
          </div>
        )}
      </header>

      {ACHIEVEMENT_GROUPS.map((g) => {
        const items = list.filter((a) => a.group === g.id);
        return (
          <section key={g.id} className="wall-row" aria-labelledby={`wall-${g.id}`}>
            <h3 id={`wall-${g.id}`} className="wall-title">
              <span className="scrawl">{g.title}</span>
              <span className="wall-hint">{g.hint}</span>
              <span className="wall-tally">{items.filter((a) => a.unlocked).length}/{items.length}</span>
            </h3>
            <ul className="jots">
              {items.map((a) => <Scrap key={a.id} a={a} i={n++} />)}
              {SCRAWL[g.id] && <li className="jot-gap" role="presentation" aria-hidden><span className="scrawl">{SCRAWL[g.id]}</span></li>}
            </ul>
          </section>
        );
      })}
    </section>
  );
}

function Scrap({ a, i }: { a: Achievement; i: number }) {
  return (
    <li className={`jot paper ${PAPER[i % PAPER.length]} ${a.unlocked ? "on" : ""}`} style={{ ["--r" as string]: `${TILT[i % TILT.length]}deg` }}>
      <i className={i % 3 === 1 ? "pin-bit" : "tape-bit"} aria-hidden />
      <div className="jot-top" aria-hidden>
        <span className="jot-icon">
          {a.icon}
          {a.unlocked && <svg viewBox="0 0 90 80"><path d="M12 44C6 18 34 5 54 8c24 3 32 22 27 40-6 20-32 28-50 22C14 64 8 44 22 26" /></svg>}
        </span>
        {a.unlocked && <span className="scrawl jot-yes">YES!</span>}
      </div>
      <strong className="jot-name">{a.title}</strong>
      <p>{a.how}</p>
      <div className="jot-foot">
        {!a.unlocked && a.need > 1 && <div className="jot-bar" aria-hidden><i style={{ width: `${pct(a) * 100}%` }} /></div>}
        <span>{a.unlocked && <b aria-hidden>✓ </b>}{status(a)}</span>
      </div>
    </li>
  );
}

type Pt = { x: number; y: number };

/** Red marker lines behind the scraps: thin ones everywhere, and a thick one joining up everything unlocked so far. */
function Marker({ list }: { list: Achievement[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [at, setAt] = useState<Pt[]>([]);
  useLayoutEffect(() => {
    const wall = ref.current!.parentElement!;
    const measure = () => setAt([...wall.querySelectorAll<HTMLElement>(".jot")].map((el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 })));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wall);
    return () => ro.disconnect();
  }, []);
  const line = (a: Pt, b: Pt) => `M${a.x} ${a.y}L${b.x} ${b.y}`;
  // Same order as the scraps on the wall, which is the order of the list.
  const have = at.filter((_, i) => list[i]?.unlocked);
  return (
    <svg ref={ref} className="wall-lines" aria-hidden>
      {at.map((a, i) => { const b = at[(i * 5 + 7) % at.length]; return b !== a && <path key={i} d={line(a, b)} />; })}
      {at.map((a, i) => { const b = at[(i * 3 + 11) % at.length]; return i % 3 === 0 && b !== a && <path key={`t${i}`} className={i % 2 ? "green" : "blue"} d={line({ x: a.x + 30, y: a.y }, { x: b.x - 40, y: b.y })} />; })}
      {have.slice(1).map((b, i) => <path key={`s${i}`} className="on" d={line(have[i], b)} />)}
    </svg>
  );
}
