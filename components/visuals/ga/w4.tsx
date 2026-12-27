"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

/* ───────── Pairwise judging ───────── */
const JUDGES = [{ n: "Strict Sana", s: { A: 5, B: 4, C: 3 } }, { n: "Generous Gopal", s: { B: 8, C: 7, D: 6 } }] as { n: string; s: Record<string, number> }[];
const POSTERS = ["A", "B", "C", "D"];
const avg = (p: string) => { const v = JUDGES.filter((j) => p in j.s).map((j) => j.s[p]); return v.reduce((a, b) => a + b, 0) / v.length; };
const PAIRS = JUDGES.flatMap((j) => { const k = Object.keys(j.s); return k.flatMap((x, i) => k.slice(i + 1).map((y) => ({ j: j.n, win: j.s[x] > j.s[y] ? x : y, lose: j.s[x] > j.s[y] ? y : x }))); });
const rate = (p: string) => { const m = PAIRS.filter((x) => x.win === p || x.lose === p); return m.filter((x) => x.win === p).length / m.length; };
export function PairwiseVisual() {
  const [mode, setMode] = useState<"score" | "pair">("score");
  const [why, setWhy] = useState(false);
  const val = mode === "score" ? avg : rate;
  const order = [...POSTERS].sort((a, b) => val(b) - val(a));
  return (
    <div className="viz">
      <VizHead title="two judges, four posters" how={<>Nobody saw every poster, and one judge is much harsher than the other. Rank them by <b>average score</b>, then by <Tip tip="Showing two things and asking only: which is better?">pairwise</Tip> choices.</>} />
      <Pick value={mode} set={setMode} options={[{ id: "score", label: "average score out of 10" }, { id: "pair", label: "which of these two is better?" }]} />
      <div className="vx-docs">{order.map((p, i) => { const tie = i > 0 && val(order[i - 1]) === val(p); return <div key={p} className={`vx-doc ${i === 0 || (tie && i === 1) ? "pick" : ""}`}><b>{tie ? "=" : `#${i + 1}`} · Poster {p}</b>{mode === "score" ? `average ${avg(p)}` : `won ${Math.round(rate(p) * 100)}% of its match-ups`}</div>; })}</div>
      <Toggle on={why} set={setWhy}>show who judged what</Toggle>
      {why && <div className="vx-cols">{JUDGES.map((j) => <div key={j.n} className="vx-box"><span className="vx-h">{j.n}</span>{mode === "score" ? Object.entries(j.s).map(([p, s]) => <span key={p}>Poster {p}: <b>{s}</b></span>) : PAIRS.filter((x) => x.j === j.n).map((x) => <span key={x.win + x.lose}><b>{x.win}</b> beats {x.lose}</span>)}</div>)}</div>}
      <Narrator k={mode} tone={mode === "score" ? "bad" : "good"}>
        {mode === "score" ? "Poster D ties for first, although the only judge who saw it liked it least. Poster A ties for last, although its judge liked it best. Its only judge was the strict one."
          : "A comes first and D last, which is what both judges actually said. “Which is better?” doesn't care how generous a judge is."}
      </Narrator>
    </div>
  );
}

/* ───────── The shared pot ───────── */
type Move = "fair" | "slash";
const PAY: Record<Move, Record<Move, [number, number]>> = { fair: { fair: [10, 10], slash: [4, 14] }, slash: { fair: [14, 4], slash: [6, 6] } };
export function SharedPotVisual() {
  const [who, setWho] = useState<"copy" | "greedy">("copy");
  const [log, setLog] = useState<Move[]>([]);
  const them = log.map((_, i): Move => (who === "greedy" ? "slash" : i === 0 ? "fair" : log[i - 1]));
  const mine = log.reduce((t, m, i) => t + PAY[m][them[i]][0], 0), theirs = log.reduce((t, m, i) => t + PAY[m][them[i]][1], 0);
  const over = log.length === 5, last = log.length - 1;
  const pick = (w: "copy" | "greedy") => { setWho(w); setLog([]); };
  return (
    <div className="viz">
      <VizHead title="two stalls, one crowd" how={<>Each month, you and the stall next door choose: <b>fair prices</b> or a <b>huge discount</b>. Play five months, then try the other neighbour.</>} />
      <Pick value={who} set={pick} options={[{ id: "copy", label: "neighbour copies your last move" }, { id: "greedy", label: "neighbour always slashes prices" }]} />
      <div className="vx-table-wrap"><table className="vx-table"><thead><tr><th>profit (you, them)</th><th>they stay fair</th><th>they slash</th></tr></thead><tbody>{(["fair", "slash"] as Move[]).map((m) => <tr key={m}><td>you {m === "fair" ? "stay fair" : "slash"}</td>{(["fair", "slash"] as Move[]).map((t) => <td key={t} className={last >= 0 && log[last] === m && them[last] === t ? "win" : ""}>{PAY[m][t].join(", ")}</td>)}</tr>)}</tbody></table></div>
      <div className="vx-row"><button type="button" className="btn sm green" disabled={over} onClick={() => setLog([...log, "fair"])}>Fair prices</button><button type="button" className="btn sm red" disabled={over} onClick={() => setLog([...log, "slash"])}>Huge discount</button><button type="button" className="btn sm ghost" onClick={() => setLog([])}>↺ Start over</button><span className="vx-pill">month {log.length} of 5</span></div>
      <div className="vx-cols"><div className="vx-box"><span className="vx-h">you</span><span className="vx-big">{mine}</span></div><div className="vx-box"><span className="vx-h">neighbour</span><span className="vx-big">{theirs}</span></div><div className="vx-box"><span className="vx-h">together (best possible {log.length * 20})</span><span className="vx-big">{mine + theirs}</span></div></div>
      <Narrator k={`${who}${log.join()}`} tone={!over ? "info" : mine + theirs === 100 ? "good" : "bad"}>
        {!log.length ? "In any single month, slashing pays you more, whatever they do. So why wouldn't everyone do it?"
          : over ? (mine + theirs === 100 ? "Five fair months: 50 each, the most the two of you can make together." : who === "greedy" ? `You made ${mine}. Against someone who always slashes, staying fair every time only costs you.` : `You made ${mine}; five fair months would have made 50 each. Each quick win cost you afterwards.`)
          : log[last] === "slash" && them[last] === "fair" ? "A great month for you: 14. But your neighbour noticed." : log[last] === "slash" ? "Both slashed: 6 each. The customers are happy and the stalls are poor." : them[last] === "slash" ? "You stayed fair and they didn't: only 4 for you." : "10 each. Not the biggest month, but it can go on for ever."}
      </Narrator>
    </div>
  );
}

/* ───────── One chart, one story ───────── */
const TIME = [["Sleep", 540, 535], ["Paid work", 90, 310], ["Housework", 290, 60], ["Meals", 95, 100], ["Phone & TV", 120, 145]] as const;
export function OneStoryVisual() {
  const [title, setTitle] = useState(false);
  const [sort, setSort] = useState(false);
  const [focus, setFocus] = useState(false);
  const rows = [...TIME].sort((a, b) => (sort ? Math.abs(b[1] - b[2]) / Math.max(b[1], b[2]) - Math.abs(a[1] - a[2]) / Math.max(a[1], a[2]) : 0));
  const n = [title, sort, focus].filter(Boolean).length;
  return (
    <div className="viz">
      <VizHead title="the three-second test" how={<>Someone walks past your poster. What will they remember? The data never changes (it&apos;s made up). Only the way you show it does.</>} />
      <div className="vx-row">
        <Toggle on={title} set={setTitle}>put the finding in the title</Toggle><Toggle on={sort} set={setSort}>biggest difference first</Toggle><Toggle on={focus} set={setFocus}>colour only what matters</Toggle>
      </div>
      <div className="vx-box" style={{ background: "var(--paper)" }}>
        <b style={{ fontSize: "1.05rem" }}>{title ? "Women in this town do almost 5 times as much housework as men" : "Time use by activity and gender (minutes per day)"}</b>
        {rows.map(([k, w, m]) => { const dim = focus && k !== "Housework"; return (
          <div key={k} style={{ display: "grid", gridTemplateColumns: "84px 1fr", gap: 8, alignItems: "center", fontSize: ".78rem", opacity: dim ? 0.45 : 1 }}>
            <span>{k}</span>
            <span style={{ display: "grid", gap: 2 }}>{[[w, "var(--pink)", "women"], [m, "var(--blue)", "men"]].map(([v, c, l]) => <span key={String(l)} style={{ display: "flex", gap: 6, alignItems: "center" }}><i style={{ display: "block", height: 10, width: `${(Number(v) / 540) * 70}%`, background: dim ? "var(--ink-3)" : String(c), borderRadius: 3, transition: "all .3s" }} /><span className="mono" style={{ fontSize: ".68rem", whiteSpace: "nowrap" }}>{v} {l}</span></span>)}</span>
          </div>); })}
      </div>
      <Narrator k={`${title}${sort}${focus}`} tone={n === 3 ? "good" : "info"}>
        {n === 3 ? "Same numbers, but now nobody has to hunt. The title says it, the first bars prove it, and nothing else competes." : n === 0 ? "Correct, complete and forgettable. The passer-by remembers “something about time”."
          : title && !focus ? "The title makes a claim. Help the eye find the bars that prove it." : focus && !title ? "The eye goes to one place now, but it has to work out why. Say it in the title." : "Better. What else is still making the reader work?"}
      </Narrator>
    </div>
  );
}
