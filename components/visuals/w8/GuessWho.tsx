"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type P = { n: string; glasses: boolean; hat: boolean; tea: boolean; scarf: boolean };
const PEOPLE: P[] = [
  { n: "Asha", glasses: true, hat: true, tea: true, scarf: true },
  { n: "Ben", glasses: true, hat: true, tea: false, scarf: false },
  { n: "Chitra", glasses: true, hat: false, tea: true, scarf: false },
  { n: "Dev", glasses: true, hat: false, tea: false, scarf: false },
  { n: "Esha", glasses: false, hat: true, tea: true, scarf: true },
  { n: "Farhan", glasses: false, hat: true, tea: false, scarf: false },
  { n: "Gita", glasses: false, hat: false, tea: true, scarf: false },
  { n: "Hari", glasses: false, hat: false, tea: false, scarf: false },
];
const QS: { id: string; q: string; f: (p: P) => boolean }[] = [
  { id: "ben", q: "Is it Ben?", f: (p) => p.n === "Ben" },
  { id: "scarf", q: "Wearing a scarf?", f: (p) => p.scarf },
  { id: "glasses", q: "Wearing glasses?", f: (p) => p.glasses },
  { id: "hat", q: "Wearing a hat?", f: (p) => p.hat },
  { id: "tea", q: "Drinking tea?", f: (p) => p.tea },
];
const SECRETS = ["Gita", "Farhan", "Chitra", "Hari"];

export function GuessWhoVisual() {
  const [game, setGame] = useState(0);
  const [asked, setAsked] = useState<string[]>([]);
  const secret = PEOPLE.find((p) => p.n === SECRETS[game % SECRETS.length])!;
  const fits = (ids: string[]) => PEOPLE.filter((p) => ids.every((id) => { const f = QS.find((q) => q.id === id)!.f; return f(p) === f(secret); }));
  const left = fits(asked);
  const worst = (f: (p: P) => boolean) => { const y = left.filter(f).length; return Math.max(y, left.length - y); };
  const best = Math.min(...QS.filter((q) => !asked.includes(q.id)).map((q) => worst(q.f)));
  const done = left.length === 1;
  const before = asked.length ? fits(asked.slice(0, -1)).length : 8;
  return (
    <div className="viz">
      <VizHead
        title="ask the question that rules out most"
        how={<>Someone took the last samosa. Find out who, in as few questions as you can. Each button shows the{" "}
          <Tip tip="If the answer goes against you, how many people could still have done it? Lower is better.">worst case</Tip>: how many suspects could still be left.</>}
      />
      <div className="vx-docs">
        {PEOPLE.map((p) => (
          <div key={p.n} className={`vx-doc ${left.includes(p) ? (done ? "pick" : "") : "dim"}`}>
            <b style={left.includes(p) ? undefined : { textDecoration: "line-through" }}>{p.n}</b>
            {[p.glasses && "👓 glasses", p.hat && "🎩 hat", p.tea && "🍵 tea", p.scarf && "🧣 scarf"].filter(Boolean).join(" · ") || "nothing special"}
          </div>
        ))}
      </div>
      <div className="vx-row">
        {QS.map((q) => (
          <button key={q.id} type="button" className={`scenario ${asked.includes(q.id) ? "on" : ""}`} disabled={asked.includes(q.id) || done} onClick={() => setAsked((a) => [...a, q.id])}>
            {q.q}{!asked.includes(q.id) && !done && <span className="mono" style={{ fontSize: ".68rem" }}> · worst case {worst(q.f)}{worst(q.f) === best && best < left.length ? " ★" : ""}</span>}
          </button>
        ))}
      </div>
      <div className="vx-cols">
        <div className={`vx-box ${done ? "good" : ""}`}><span className="vx-h">still possible</span><span className="vx-big">{left.length} of 8</span></div>
        <div className="vx-box"><span className="vx-h">questions asked</span><span className="vx-big">{asked.length}</span></div>
      </div>
      <div className="vx-row"><button type="button" className="btn sm ghost" onClick={() => { setAsked([]); setGame((g) => g + 1); }}>↺ New culprit</button></div>
      <Narrator k={`${game}${asked.join()}`} tone={done ? "good" : asked.length && before - left.length <= 1 ? "bad" : "info"}>
        {done ? `It was ${secret.n}, in ${asked.length} questions. ${asked.length === 3 ? "Three is the best you can count on with 8 suspects: 8 → 4 → 2 → 1." : "Three is always possible: pick a starred question every time."}`
          : !asked.length ? "“Is it Ben?” is tempting, but it probably leaves 7 people. A question that splits the group in half always leaves 4."
          : `That took you from ${before} to ${left.length}. ${before - left.length === 0 ? "You learned nothing new: the earlier answers had already told you that." : before - left.length === 1 ? "A narrow question usually rules out just one person." : "Everyone who doesn't fit all the clues so far is crossed out."}`}
      </Narrator>
    </div>
  );
}
