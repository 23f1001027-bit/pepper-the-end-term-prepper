"use client";
import { useMemo, useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

/* ───────── Working while you sleep ───────── */
const OPEN: [number, number][] = [[47, 59], [203, 214], [388, 399]];
const EVERY = [60, 30, 15, 10, 5];
export function NightWatchVisual() {
  const [e, setE] = useState(0);
  const [cloud, setCloud] = useState(false);
  const [login, setLogin] = useState(false);
  const every = EVERY[e], checks = Array.from({ length: Math.floor(480 / every) + 1 }, (_, i) => i * every);
  const awake = (t: number) => cloud || t <= 40; // the laptop goes to sleep at 22:40
  const seen = OPEN.filter(([a, b]) => checks.some((t) => awake(t) && t >= a && t <= b)).length;
  const done = seen > 0 && login;
  const X = (t: number) => 10 + (t / 480) * 380;
  return (
    <div className="viz">
      <VizHead title="a door that opens at night" how={<>Between 22:00 and 06:00, a task opens three times, for about 12 minutes each. Set up an agent so that <b>at least one</b> gets done while you sleep.</>} />
      <svg viewBox="0 0 400 66" className="vx-svg" role="img" aria-label="Night timeline">
        {OPEN.map(([a, b]) => <rect key={a} x={X(a)} y={10} width={X(b) - X(a)} height={30} fill="var(--yellow)" stroke="var(--ink)" />)}
        {checks.map((t) => <line key={t} x1={X(t)} x2={X(t)} y1={18} y2={40} stroke={!awake(t) ? "var(--line-2)" : OPEN.some(([a, b]) => t >= a && t <= b) ? "var(--good)" : "var(--ink-3)"} strokeWidth={awake(t) ? 2.5 : 1.5} />)}
        {[0, 2, 4, 6, 8].map((h) => <text key={h} x={Math.min(382, Math.max(18, X(h * 60)))} y={58} fontSize={10} textAnchor="middle" fill="var(--ink)">{String((22 + h) % 24).padStart(2, "0")}:00</text>)}
      </svg>
      <label className="vx-row">look every <input type="range" min={0} max={4} value={e} onChange={(x) => setE(+x.target.value)} aria-label="how often to check" /> <b className="mono">{every} min</b></label>
      <Toggle on={cloud} set={setCloud}>run it on a machine that stays awake</Toggle>
      <Toggle on={login} set={setLogin}>sign in and test the whole job before bed</Toggle>
      <div className="vx-cols"><div className={`vx-box ${seen ? "good" : "bad"}`}><span className="vx-h">openings noticed</span><span className="vx-big">{seen} of 3</span></div><div className="vx-box"><span className="vx-h">looks during the night</span><span className="vx-big">{checks.filter(awake).length}</span></div><div className={`vx-box ${done ? "good" : "bad"}`}><span className="vx-h">in the morning</span><b>{done ? "Done ✓" : "Not done"}</b></div></div>
      <Narrator k={`${e}${cloud}${login}`} tone={done ? "good" : "bad"}>
        {!cloud ? "Your laptop fell asleep at 22:40 and took the agent with it. Nothing ran after that." : !seen ? "Awake all night, and it still missed all three. A 12-minute opening can fall between two looks. Look more often than the shortest opening."
          : !login ? "It saw the door open, then hit a login page at 1 a.m. with nobody to help." : every === 5 ? "All done. Every 5 minutes is more than this needs, though: every 10 can't miss a 12-minute opening either." : seen < 3 ? "Done, with some luck. With bigger gaps between looks, another night could go differently." : "Done, and no luck needed: the gap between looks is shorter than any opening."}
      </Narrator>
    </div>
  );
}

/* ───────── Small numbers trap ───────── */
const DIST: { n: string; pop: number; c: number }[] = [
  { n: "Anji", pop: 20, c: 1 }, { n: "Belur", pop: 25, c: 0 }, { n: "Chand", pop: 30, c: 6 }, { n: "Deoli", pop: 40, c: 7 }, { n: "Etah", pop: 45, c: 1 }, { n: "Fagu", pop: 70, c: 11 },
  { n: "Gaya", pop: 300, c: 33 }, { n: "Hapur", pop: 800, c: 74 }, { n: "Idar", pop: 1500, c: 240 }, { n: "Jhansi", pop: 2500, c: 257 }, { n: "Kota", pop: 5000, c: 492 }, { n: "Latur", pop: 9000, c: 905 },
];
const pct = (d: (typeof DIST)[number]) => (d.c / d.pop) * 100;
export function SmallNumbersVisual() {
  const [min, setMin] = useState(0);
  const CUT = [0, 50, 200, 1000];
  const left = DIST.filter((d) => d.pop >= CUT[min]), top = left.reduce((a, b) => (pct(b) > pct(a) ? b : a)), low = left.reduce((a, b) => (pct(b) < pct(a) ? b : a));
  const X = (p: number) => 30 + ((Math.log10(p) - 1.2) / 2.9) * 350, Y = (v: number) => 130 - v * 5.4;
  return (
    <div className="viz">
      <VizHead title="which town has the most coughs?" how={<>Twelve made-up towns. Overall, about 10% of people cough. The headline writes itself… or does it? Raise the <b>smallest number of people asked</b>.</>} />
      <svg viewBox="0 0 400 156" className="vx-svg" role="img" aria-label="Share of people who cough by number of people asked">
        <line x1={30} x2={390} y1={Y(10)} y2={Y(10)} stroke="var(--ink-3)" strokeDasharray="5 4" /><text x={30} y={Y(10) + 11} fontSize={9} fill="var(--ink-2)">10% overall</text>
        {DIST.map((d) => { const on = left.includes(d); return <g key={d.n} opacity={on ? 1 : 0.18}><circle cx={X(d.pop)} cy={Y(pct(d))} r={6} fill={d === top ? "var(--red)" : "var(--blue)"} stroke="var(--ink)" />{on && (d === top || d === low) && <text x={X(d.pop)} y={Y(pct(d)) - 10} fontSize={10} fontWeight={700} textAnchor="middle" fill="var(--ink)">{d.n} {pct(d).toFixed(0)}%</text>}</g>; })}
        <text x={30} y={150} fontSize={9} fill="var(--ink-2)">few people asked</text><text x={390} y={150} fontSize={9} textAnchor="end" fill="var(--ink-2)">many people asked →</text>
      </svg>
      <label className="vx-row">leave out towns with fewer than <input type="range" min={0} max={3} value={min} onChange={(e) => setMin(+e.target.value)} aria-label="minimum people asked" /> <b className="mono">{CUT[min]} people</b></label>
      <div className="vx-box"><span className="vx-h">today&apos;s headline</span><b>“{top.n} is the coughing capital: {pct(top).toFixed(0)}%!” ({top.c} of {top.pop} people)</b></div>
      <Narrator k={min} tone={min === 0 ? "bad" : min === 1 ? "info" : "good"}>
        {min === 0 ? "Chand is top with 6 coughs out of 30 people. Two fewer and it's nothing special. The lowest town, Belur, is tiny as well: small groups swing to both extremes."
          : min === 1 ? "The tiniest towns are gone, and so are the wildest numbers. Only a few hundred people or more give you something steady."
          : "Now there's a story. Idar asked 1,500 people and still stands out at 16%. That's surprising and solid, so it's worth asking why."}
      </Narrator>
    </div>
  );
}

/* ───────── Ten seconds ───────── */
const FACTS = [
  { id: "charge", t: "Full charge in 8 minutes", s: 3, v: 3 }, { id: "price", t: "₹499 for students", s: 2, v: 3 }, { id: "wifi", t: "Works without wifi", s: 2, v: 2 },
  { id: "colour", t: "Comes in six colours", s: 2, v: 1 }, { id: "shell", t: "Aerospace-grade polymer shell", s: 4, v: 1 }, { id: "best", t: "“India's No. 1!”", s: 2, v: 0 },
];
export function TenSecondsVisual() {
  const [on, setOn] = useState<string[]>(["charge", "colour", "shell"]);
  const sel = FACTS.filter((f) => on.includes(f.id)), time = 2 + sel.reduce((t, f) => t + f.s, 0), v = sel.reduce((t, f) => t + f.v, 0);
  const over = time > 10, lie = on.includes("best"), good = !over && !lie && v >= 8;
  return (
    <div className="viz">
      <VizHead title="only ten seconds" how={<>A silent ad for a phone charger, shown to college students. The product name needs the last 2 seconds. Tap facts to add or remove them. The brief only lets you use <b>facts you were given</b>, and “No. 1” wasn&apos;t one of them.</>} />
      <div className="vx-row">{FACTS.map((f) => <button key={f.id} type="button" className={`scenario ${on.includes(f.id) ? "on" : ""}`} aria-pressed={on.includes(f.id)} onClick={() => setOn(on.includes(f.id) ? on.filter((x) => x !== f.id) : [...on, f.id])}>{f.t} <span className="mono" style={{ fontSize: ".68rem" }}>{f.s}s</span></button>)}</div>
      <div className="vx-meter" style={{ ["--c" as string]: over ? "var(--red)" : "var(--green)" }}><i style={{ width: `${Math.min(100, time * 6.6)}%` }} /><b style={{ left: "66%" }} /></div>
      <div className="vx-cols"><div className={`vx-box ${over ? "bad" : ""}`}><span className="vx-h">time to read</span><span className="vx-big">{time}s</span></div><div className="vx-box"><span className="vx-h">reasons a student would care</span><span className="vx-big">{"★".repeat(Math.min(v, 9)) || "none"}</span></div></div>
      <Narrator k={on.join()} tone={good ? "good" : over || lie ? "bad" : "info"}>
        {lie ? "Nobody gave you that fact. One made-up claim, and the true ones stop counting." : over ? "Too long: the ad ends before your product's name appears. What could you drop without anyone missing it?" : good ? "Fast, cheap, works offline, name at the end. Everything left has earned its place." : "It fits. Is it what a student would care about most?"}
      </Narrator>
    </div>
  );
}

/* ───────── Counting time once ───────── */
const STAY = [{ d: "phone", a: 0, b: 25 }, { d: "laptop", a: 15, b: 40 }, { d: "phone", a: 50, b: 53 }, { d: "laptop", a: 60, b: 80 }];
export function OverlapTimeVisual() {
  const [merge, setMerge] = useState(false);
  const [skip, setSkip] = useState(false);
  let list = STAY.map((s) => ({ a: s.a, b: s.b }));
  if (merge) list = list.reduce<{ a: number; b: number }[]>((o, s) => { const l = o.at(-1); if (l && s.a <= l.b) l.b = Math.max(l.b, s.b); else o.push({ ...s }); return o; }, []);
  if (skip) list = list.filter((s) => s.b - s.a >= 5);
  const total = list.reduce((t, s) => t + s.b - s.a, 0), here = total >= 65, right = merge && skip;
  const L = (v: number) => `${(v / 90) * 100}%`;
  return (
    <div className="viz">
      <VizHead title="was Ben there for 65 minutes?" how={<>Ben joined a class four times, once on two devices. Stays of <b>under 5 minutes don&apos;t count</b>. Work out his total the right way.</>} />
      <div className="vx-gantt">
        {STAY.map((s, i) => <div key={i} className="vx-gantt-row"><span>{s.d}</span><div className="vx-gantt-track"><i className="vx-gantt-bar" style={{ left: L(s.a), width: L(s.b - s.a) }} /></div></div>)}
        <div className="vx-gantt-row"><b>counted</b><div className="vx-gantt-track">{list.map((s, i) => <i key={i} className="vx-gantt-bar" style={{ left: L(s.a), width: L(s.b - s.a), ["--c" as string]: "var(--green)", opacity: merge ? 1 : 0.55 }} />)}</div></div>
      </div>
      <Toggle on={merge} set={setMerge}>join stays that overlap</Toggle><Toggle on={skip} set={setSkip}>drop stays under 5 minutes</Toggle>
      <div className="vx-cols"><div className="vx-box"><span className="vx-h">sum</span><b className="mono">{list.map((s) => s.b - s.a).join(" + ")}</b></div><div className={`vx-box ${right ? "good" : "bad"}`}><span className="vx-h">total</span><span className="vx-big">{total} min</span><b>{here ? "marked present" : "marked absent"}</b></div></div>
      <Narrator k={`${merge}${skip}`} tone={right ? "good" : "bad"}>
        {right ? "60 minutes, so he misses the mark. Sort the stays by start time, join the ones that touch, then apply the rule." : !merge ? "From minute 15 to 25 he was on both devices, so those 10 minutes were counted twice. That's enough to change the result." : "Each minute counts once now. One rule is still missing: a 3-minute visit is in there."}
      </Narrator>
    </div>
  );
}

/* ───────── Which tasks first? ───────── */
const TASKS = [{ n: "Maze", m: 30, t: 30 }, { n: "Quiz", m: 10, t: 5 }, { n: "Song", m: 15, t: 20 }, { n: "Riddle", m: 8, t: 4 }, { n: "Code", m: 14, t: 10 }, { n: "Poster", m: 5, t: 15 }];
export function TimeBoxVisual() {
  const [on, setOn] = useState<string[]>(["Maze"]);
  const [per, setPer] = useState(false);
  const sum = (l: typeof TASKS) => l.reduce((a, x) => ({ m: a.m + x.m, t: a.t + x.t }), { m: 0, t: 0 });
  const best = useMemo(() => Math.max(...Array.from({ length: 64 }, (_, b) => sum(TASKS.filter((_, i) => (b >> i) & 1))).filter((x) => x.t <= 45).map((x) => x.m)), []);
  const now = sum(TASKS.filter((t) => on.includes(t.n))), over = now.t > 45, win = !over && now.m === best;
  return (
    <div className="viz">
      <VizHead title="45 minutes, too many tasks" how={<>Tap tasks to add them. Get the most marks you can <b>before time runs out</b>.</>} />
      <div className="vx-docs">{TASKS.map((t) => <button key={t.n} type="button" className={`vx-doc ${on.includes(t.n) ? "pick" : ""}`} style={{ textAlign: "left", font: "inherit", fontSize: ".78rem", color: "inherit", cursor: "pointer" }} aria-pressed={on.includes(t.n)} onClick={() => setOn(on.includes(t.n) ? on.filter((x) => x !== t.n) : [...on, t.n])}><b>{t.n}</b>{t.m} marks · {t.t} min{per && <><br /><span className="mono">{(t.m / t.t).toFixed(1)} marks a minute</span></>}</button>)}</div>
      <Toggle on={per} set={setPer}>show marks per minute</Toggle>
      <div className="vx-cols"><div className={`vx-box ${over ? "bad" : ""}`}><span className="vx-h">time</span><span className="vx-big">{now.t} of 45</span></div><div className={`vx-box ${win ? "good" : ""}`}><span className="vx-h">marks</span><span className="vx-big">{over ? "—" : now.m}</span><small>best possible: {best}</small></div></div>
      <Narrator k={on.join()} tone={win ? "good" : over ? "bad" : "info"}>
        {over ? "Too much. Something will be left half done, and half-done tasks often earn nothing." : win ? `${best} marks, the best there is. The quick ones first, then whatever makes good use of the time left.` : on.length === 1 && on[0] === "Maze" ? "The biggest task looks tempting, but it takes most of your time. What do the small ones give you per minute?" : `${45 - now.t} minutes free. Could a different mix do better?`}
      </Narrator>
    </div>
  );
}
