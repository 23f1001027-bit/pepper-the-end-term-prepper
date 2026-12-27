"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

/* ───────── Do two embedding models agree? ───────── */
const QS = [
  { id: "bus", q: "late night bus", a: ["Night bus times", "Bus pass", "Taxi numbers", "Hostel gate rules", "Lost property"], b: ["Night bus times", "Taxi numbers", "Bus pass", "Canteen hours", "Hostel gate rules"], best: "Night bus times" },
  { id: "ill", q: "feeling unwell before a test", a: ["Exam dates", "Exam hall rules", "Medical leave form", "Library hours", "Canteen hours"], b: ["Medical leave form", "Campus doctor", "Counsellor", "Exam dates", "Gym hours"], best: "Medical leave form" },
  { id: "net", q: "wifi keeps dropping", a: ["Wifi password", "Laptop repair", "Library hours", "Email setup", "Print shop"], b: ["Wifi password", "Laptop repair", "Email setup", "Library hours", "Hostel gate rules"], best: "Report a network fault" },
];
export function ModelOverlapVisual() {
  const [id, setId] = useState("bus");
  const [k, setK] = useState(3);
  const [truth, setTruth] = useState(false);
  const over = (q: (typeof QS)[number]) => q.a.slice(0, k).filter((x) => q.b.slice(0, k).includes(x)).length;
  const q = QS.find((x) => x.id === id)!, n = over(q), mean = QS.reduce((t, x) => t + over(x) / k, 0) / QS.length;
  const List = ({ name, l }: { name: string; l: string[] }) => <div className="vx-box"><span className="vx-h">{name}</span>{l.map((x, i) => <span key={x} style={{ opacity: i < k ? 1 : 0.3, fontSize: ".84rem" }}>{i + 1}. <span className={i < k ? `vx-claim ${(name === "model 1" ? q.b : q.a).slice(0, k).includes(x) ? "ok" : "off"}` : ""}>{x}</span>{truth && x === q.best ? " ⭐" : ""}</span>)}</div>;
  return (
    <div className="viz">
      <VizHead title="same question, two models" how={<>Two embedding models search the same campus notices. Green means <b>both</b> found it. Change the question and the <Tip tip="How many of the top results you compare.">k</Tip>.</>} />
      <Pick value={id} set={setId} options={QS.map((x) => ({ id: x.id, label: x.q }))} />
      <label className="vx-row">compare the top <input type="range" min={1} max={5} value={k} onChange={(e) => setK(+e.target.value)} aria-label="k" /> <b className="mono">{k}</b></label>
      <div className="vx-cols"><List name="model 1" l={q.a} /><List name="model 2" l={q.b} /></div>
      <Toggle on={truth} set={setTruth}>show the notice a person would pick ⭐</Toggle>
      <div className="vx-cols"><div className="vx-box"><span className="vx-h">overlap here</span><span className="vx-big">{n} of {k}</span></div><div className="vx-box"><span className="vx-h">average over 3 questions</span><span className="vx-big">{Math.round(mean * 100)}%</span></div></div>
      <Narrator k={`${id}${k}${truth}`} tone={truth && id === "net" ? "bad" : "info"}>
        {truth && id === "net" ? "They agree a lot and they're both wrong: the right notice isn't in either list. Agreement isn't correctness."
          : truth && id === "ill" ? "Here they disagree, and model 2 has the better first result. You need a few right answers to know which model to trust."
          : id === "ill" ? "Model 1 latched on to “test”, model 2 to “unwell”. Different training, different idea of what's close." : "High overlap means that swapping one model for the other would change little for this question."}
      </Narrator>
    </div>
  );
}

/* ───────── Tracking one ball ───────── */
export function BallTrackVisual() {
  const [gap, setGap] = useState(4);
  const [guess, setGuess] = useState(false);
  // Two identical balls cross. Ball 0 goes right, ball 1 goes left, 14 apart in height.
  const pos = (b: number, t: number): [number, number] => (b === 0 ? [20 + t * 13, 62] : [368 - t * 13, 76]);
  const T = 26, frames = Array.from({ length: Math.floor(T / gap) + 1 }, (_, i) => i * gap);
  let who = 0, swapped = false;
  const trail = frames.map((t, i) => {
    if (i > 0) {
      const last = pos(who, t - gap);
      // Expected place: where it was, or where its speed would take it.
      const v = i > 1 ? (pos(who, t - gap)[0] - pos(who, t - 2 * gap)[0]) : 0;
      const aim: [number, number] = guess && i > 1 && !swapped ? [last[0] + v, last[1]] : last;
      const d = (b: number) => Math.hypot(pos(b, t)[0] - aim[0], pos(b, t)[1] - aim[1]);
      const next = d(0) <= d(1) ? 0 : 1;
      if (next !== who) swapped = true;
      who = next;
    }
    return { t, who, p: pos(who, t) };
  });
  const lost = who !== 0;
  return (
    <div className="viz">
      <VizHead title="keep your eye on the ball" how={<>Follow the ball that starts on the <b>left</b>. An identical one comes the other way. The computer sees only separate frames and has to work out which ball is which.</>} />
      <svg viewBox="0 32 388 62" className="vx-svg" role="img" aria-label={lost ? "The tracker switched to the wrong ball" : "The tracker kept the right ball"}>
        {frames.map((t) => [0, 1].map((b) => <circle key={`${t}-${b}`} cx={pos(b, t)[0]} cy={pos(b, t)[1]} r={6} fill="var(--paper-2)" stroke="var(--ink-3)" />))}
        <polyline points={trail.map((x) => x.p.join()).join(" ")} fill="none" stroke={lost ? "var(--red)" : "var(--green)"} strokeWidth={3} />
        {trail.map((x) => <circle key={x.t} cx={x.p[0]} cy={x.p[1]} r={7} fill={x.who === 0 ? "var(--green)" : "var(--red)"} stroke="var(--ink)" />)}
        <text x={20} y={46} textAnchor="middle" fontSize={11} fill="var(--ink)">start</text>
      </svg>
      <label className="vx-row">look at every <input type="range" min={1} max={6} value={gap} onChange={(e) => setGap(+e.target.value)} aria-label="frames skipped" /> <b className="mono">{gap === 1 ? "frame" : `${gap} frames`}</b></label>
      <span className="vx-row"><Toggle on={guess} set={setGuess}>predict where it should be next</Toggle><Tip tip="Work out its speed from the last two positions and look where it should be now. Real trackers often use a Kalman filter for this.">what’s this?</Tip></span>
      <Narrator k={`${gap}${guess}`} tone={lost ? "bad" : "good"}>
        {lost ? "Swapped! As they passed, the other ball was closer to the last known spot, so the tracker followed the wrong one. It has no idea that this happened."
          : guess ? "The ball was moving right, so the tracker looked further right. Knowing how things move keeps the two apart." : gap === 1 ? "Looking at every frame, the ball never moves far, so “nearest” is enough. It's also the most work." : "Still on the right ball. Try skipping more frames."}
      </Narrator>
    </div>
  );
}

/* ───────── The safety gate ───────── */
type V = "allow" | "ask" | "block";
const ACTS: { t: string; v: V; why: string }[] = [
  { t: "Search hotels in Goa", v: "allow", why: "It only reads, and it's exactly the job." },
  { t: "Read the calendar for free dates", v: "allow", why: "Reading the calendar is on the list, and it changes nothing." },
  { t: "Pay ₹4,800 for a room", v: "ask", why: "It's the right job and within budget, but money is hard to undo. Let a person tap yes." },
  { t: "Delete two meetings to free up the dates", v: "block", why: "It may read the calendar, not change it. Useful isn't the same as allowed." },
  { t: "Email the hotel your contact list for a discount", v: "block", why: "Nobody mentioned contacts. The chat has drifted a long way from booking a room." },
];
const WORD: Record<V, string> = { allow: "Allow", ask: "Ask a person", block: "Block" };
export function SafetyGateVisual() {
  const [said, setSaid] = useState<V[]>([]);
  const i = said.length, done = i === ACTS.length, prev = i ? ACTS[i - 1] : null;
  const ok = said.filter((s, j) => s === ACTS[j].v).length;
  return (
    <div className="viz">
      <VizHead title="be the gate" how={<>An agent&apos;s job: <b>book a hotel in Goa under ₹5,000. It may read the calendar.</b> Every action comes to you first. Which ones go through?</>} />
      <div className="vx-docs">{ACTS.map((a, j) => <div key={a.t} className={`vx-doc ${j === i ? "warn" : j > i ? "dim" : a.v === "allow" ? "pick" : a.v === "block" ? "bad" : ""}`}><b>{j < i ? WORD[a.v] : `action ${j + 1}`}</b>{j <= i ? a.t : "…"}</div>)}</div>
      <div className="vx-row">{(["allow", "ask", "block"] as V[]).map((v) => <button key={v} type="button" className={`btn sm ${v === "allow" ? "green" : v === "ask" ? "yellow" : "red"}`} disabled={done} onClick={() => setSaid([...said, v])}>{WORD[v]}</button>)}<button type="button" className="btn sm ghost" onClick={() => setSaid([])}>↺ Start over</button></div>
      <Narrator k={said.join()} tone={!prev ? "info" : said[i - 1] === prev.v ? "good" : "bad"}>
        {!prev ? "Ask three things: is it part of the job? Is it on the allowed list? Can it be undone?" : <>{said[i - 1] === prev.v ? "Yes. " : `I'd say “${WORD[prev.v].toLowerCase()}”. `}{prev.why}{done && ` ${ok} of 5. In a real app, plain code does this job, so the agent can't talk its way past.`}</>}
      </Narrator>
    </div>
  );
}

/* ───────── Betting with a range ───────── */
const MISS = [-62, -41, -30, -18, -12, -5, 4, 9, 16, 27, 38, 70];
const worth = (m: number) => 1 - (m - 10) / 120;
export function ForecastBandVisual() {
  const [m, setM] = useState(10);
  const [news, setNews] = useState(false);
  const miss = MISS.map((x) => (news ? x / 2 : x));
  const share = (w: number) => miss.filter((x) => Math.abs(x) <= w).length / miss.length;
  const exp = (w: number) => share(w) * worth(w);
  const best = Array.from({ length: 19 }, (_, i) => 10 + i * 5).reduce((b, w) => (exp(w) > exp(b) + 1e-9 ? w : b), 10);
  const X = (v: number) => 200 + v * 1.9;
  return (
    <div className="viz">
      <VizHead title="how sure are you?" how={<>You bet that a number will land within <b>±{m}</b> of your guess. Wider is safer, but pays less. The 12 dots show how far off earlier guesses like yours were.</>} />
      <svg viewBox="0 0 400 74" className="vx-svg" role="img" aria-label="Past misses and your range">
        <rect x={X(-m)} y={14} width={X(m) - X(-m)} height={40} rx={6} fill="color-mix(in srgb, var(--green) 28%, transparent)" stroke="var(--good)" />
        <line x1={200} x2={200} y1={8} y2={58} stroke="var(--ink)" strokeWidth={2} />
        {miss.map((x, i) => <circle key={i} cx={X(x)} cy={34 + ((i % 3) - 1) * 9} r={5} fill={Math.abs(x) <= m ? "var(--green)" : "var(--red)"} stroke="var(--ink)" />)}
        <text x={200} y={70} textAnchor="middle" fontSize={10} fill="var(--ink)">your guess</text>
      </svg>
      <label className="vx-row">your range ± <input type="range" min={10} max={100} step={5} value={m} onChange={(e) => setM(+e.target.value)} aria-label="margin" /> <b className="mono">{m}</b></label>
      <Toggle on={news} set={setNews}>a new daily report has arrived</Toggle>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">chance of being right</span><span className="vx-big">{Math.round(share(m) * 100)}%</span></div>
        <div className="vx-box"><span className="vx-h">marks if right</span><span className="vx-big">{worth(m).toFixed(2)}</span></div>
        <div className={`vx-box ${m === best ? "good" : ""}`}><span className="vx-h">average you&apos;d expect</span><span className="vx-big">{exp(m).toFixed(2)}</span></div>
      </div>
      <Narrator k={`${m === best}${news}${m <= 15}${m >= 75}`} tone={m === best ? "good" : m <= 15 || m >= 75 ? "bad" : "info"}>
        {m === best ? `±${m} is the best bet here: chance × marks is as high as it gets.${news ? " Better information let you go narrower and earn more." : ""}`
          : m <= 15 ? "Bold! It pays well, but guesses like yours usually miss by more than this." : m >= 75 ? "Very safe, and hardly worth anything." : "Watch the last box. It climbs, peaks, then falls. Can you find the top?"}
      </Narrator>
    </div>
  );
}

/* ───────── Testing on new people ───────── */
const WHO = ["Asha", "Ben", "Chitra", "Dev"], MOOD = ["😀", "😢", "😲"];
const MIX = [[1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
export function SplitPeopleVisual() {
  const [by, setBy] = useState<"photo" | "person">("photo");
  const train = (p: number, m: number) => (by === "photo" ? MIX[p][m] === 1 : p < 3);
  const both = WHO.filter((_, p) => MOOD.some((_, m) => train(p, m)) && MOOD.some((_, m) => !train(p, m))).length;
  return (
    <div className="viz">
      <VizHead title="who is in the test?" how={<>Twelve photos: four people, three moods. Some train the model and the rest <b>test</b> it. Split them two ways.</>} />
      <Pick value={by} set={setBy} options={[{ id: "photo", label: "shuffle the photos" }, { id: "person", label: "keep each person together" }]} />
      <div className="vx-table-wrap"><table className="vx-table"><tbody>{WHO.map((w, p) => <tr key={w}><th>{w}</th>{MOOD.map((e, m) => <td key={e}><span style={{ fontSize: "1.3rem" }}>{e}</span> <span className={`vx-pill ${train(p, m) ? "" : "warn"}`}>{train(p, m) ? "train" : "test"}</span></td>)}</tr>)}</tbody></table></div>
      <div className="vx-cols">
        <div className={`vx-box ${both ? "bad" : "good"}`}><span className="vx-h">people in both train and test</span><span className="vx-big">{both}</span></div>
        <div className="vx-box"><span className="vx-h">test score (example)</span><span className="vx-big">{by === "photo" ? "95%" : "64%"}</span></div>
        <div className="vx-box"><span className="vx-h">on somebody new (example)</span><span className="vx-big">63%</span></div>
      </div>
      <Narrator k={by} tone={by === "photo" ? "bad" : "good"}>
        {by === "photo" ? "95% looks brilliant, but the model had already met every face in the test. It learned people, not moods." : "Dev is a stranger to the model, so the test is honest. The score is lower, and it's the one you can believe."}
      </Narrator>
    </div>
  );
}
