"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

/* ───────── Does this approval cover it? ───────── */
const ASKS = [
  { id: "a", label: "₹480 to Kaveri Books, Thursday", row: ["Kaveri Books", "₹480", "Thursday", "not paid yet"], bad: -1, say: "Every detail fits, so this one is covered." },
  { id: "b", label: "₹5,000 to Kaveri Books, Thursday", row: ["Kaveri Books", "₹5,000", "Thursday", "not paid yet"], bad: 1, say: "Right shop, wrong size. An approval for ₹500 doesn't stretch to ₹5,000." },
  { id: "c", label: "₹480 to Kaveri Toys, Thursday", row: ["Kaveri Toys", "₹480", "Thursday", "not paid yet"], bad: 0, say: "A similar name isn't the same name. This is a favourite trick with fake invoices." },
  { id: "d", label: "₹480 to Kaveri Books, Saturday", row: ["Kaveri Books", "₹480", "Saturday", "not paid yet"], bad: 2, say: "The approval ran out on Friday. Ask again." },
  { id: "e", label: "the first one again, after a crash", row: ["Kaveri Books", "₹480", "Thursday", "already paid"], bad: 3, say: "The approval was for one payment, and the record shows it went out. Without that record, the retry would pay twice." },
];
const FIELDS = ["who", "how much", "when", "how often"], SLIP = ["Kaveri Books", "up to ₹500", "until Friday", "once"];
export function ApprovalMatchVisual() {
  const [id, setId] = useState("a");
  const [said, setSaid] = useState<Record<string, boolean>>({});
  const a = ASKS.find((x) => x.id === id)!, seen = id in said, right = said[id] === (a.bad < 0);
  return (
    <div className="viz">
      <VizHead title="does this approval cover it?" how={<>You&apos;re the agent, and there is one approval on file. For each request, decide: <b>act</b> or <b>stop</b>?</>} />
      <div className="vx-box warn"><span className="vx-h">approval, signed by Meera (she may approve up to ₹1,000)</span><b>Pay Kaveri Books up to ₹500, once, until Friday.</b></div>
      <Pick value={id} set={setId} options={ASKS.map((x) => ({ id: x.id, label: `${x.id in said ? "✓ " : ""}${x.label}` }))} />
      <div className="vx-row"><button type="button" className="btn sm green" disabled={seen} onClick={() => setSaid({ ...said, [id]: true })}>Act</button><button type="button" className="btn sm red" disabled={seen} onClick={() => setSaid({ ...said, [id]: false })}>Stop</button><span className="vx-pill">{Object.keys(said).length} of 5 decided</span></div>
      {seen && <div className="vx-table-wrap"><table className="vx-table"><thead><tr><th /><th>approved</th><th>asked for</th><th /></tr></thead><tbody>{FIELDS.map((f, i) => <tr key={f}><td>{f}</td><td>{SLIP[i]}</td><td>{a.row[i]}</td><td>{a.bad === i ? "❌" : "✅"}</td></tr>)}</tbody></table></div>}
      <Narrator k={`${id}${seen}`} tone={!seen ? "info" : right ? "good" : "bad"}>{seen ? `${right ? "Right." : "Look again."} ${a.say}` : "Compare the request with the approval, one detail at a time."}</Narrator>
    </div>
  );
}

/* ───────── Diagnose first ───────── */
const CHECKS = [
  { id: "disk", label: "How full is the disk?", out: "disk: 41% used", say: "Plenty of room, so it isn't the disk. A “no” is useful too." },
  { id: "db", label: "Does the database answer?", out: "database: replied in 3 ms", say: "The database is healthy. Another suspect gone." },
  { id: "log", label: "What changed, and when?", out: "09:58  new version released\n09:59  first errors appear", say: "The errors started a minute after the release. One question pointed straight at the cause." },
];
const FIXES = [{ id: "disk", label: "Clear the disk" }, { id: "db", label: "Move to the backup database" }, { id: "log", label: "Go back to the last version" }];
export function DiagnoseVisual() {
  const [seen, setSeen] = useState<string[]>([]);
  const [wiped, setWiped] = useState(false);
  const [fix, setFix] = useState("");
  const [last, setLast] = useState("");
  const knows = seen.includes("log") || (seen.includes("disk") && seen.includes("db"));
  const good = fix === "log" && knows;
  return (
    <div className="viz">
      <VizHead title="the site is down" how={<>Three possible causes: a full <b>disk</b>, a dead <b>database</b> or a bad <b>release</b>. Use as few checks as you need, then choose a fix.</>} />
      <span className="vx-h">look (safe, changes nothing)</span>
      <div className="vx-row">{CHECKS.map((c) => <button key={c.id} type="button" className={`scenario ${seen.includes(c.id) ? "on" : ""}`} disabled={!!fix || seen.includes(c.id) || (wiped && c.id === "log")} onClick={() => { setSeen([...seen, c.id]); setLast(c.id); }}>{c.label}</button>)}</div>
      <span className="vx-h">act (changes things)</span>
      <div className="vx-row">
        <button type="button" className="scenario" disabled={!!fix || wiped} onClick={() => { setWiped(true); setLast("restart"); }}>Restart everything and hope</button>
        {FIXES.map((f) => <button key={f.id} type="button" className={`scenario ${fix === f.id ? "on" : ""}`} disabled={!!fix} onClick={() => { setFix(f.id); setLast("fix"); }}>{f.label}</button>)}
      </div>
      <pre className="vx-log">{seen.map((id) => CHECKS.find((c) => c.id === id)!.out).join("\n") || "nothing checked yet"}{wiped ? "\n(restarted: older logs were lost)" : ""}</pre>
      <div className="vx-row"><button type="button" className="btn sm ghost" onClick={() => { setSeen([]); setWiped(false); setFix(""); setLast(""); }}>↺ Start over</button><span className="vx-pill">{seen.length} check{seen.length === 1 ? "" : "s"} used</span></div>
      <Narrator k={`${last}${seen.length}${fix}`} tone={fix ? (good ? "good" : "bad") : last === "restart" ? "bad" : "info"}>
        {fix ? (good ? `Fixed, with ${seen.length} check${seen.length > 1 ? "s" : ""} and a record that explains why. Now confirm that the errors really stopped before you write “done”.` : fix === "log" ? "It worked, but it was a guess: your evidence didn't point there yet. You couldn't explain it to anyone." : "Still down. That fix was for a problem you don't have.")
          : last === "restart" ? "It came back for a minute, then failed again. The restart also wiped the best clue."
          : last ? CHECKS.find((c) => c.id === last)!.say : "Which one question would tell you the most?"}
      </Narrator>
    </div>
  );
}

/* ───────── Morphing with landmarks ───────── */
type Face = { l: [number, number]; r: [number, number]; m: [number, number]; w: number; h: number; hair: string };
const F1: Face = { l: [66, 82], r: [104, 82], m: [85, 122], w: 46, h: 58, hair: "#2b2b2b" };
const F2: Face = { l: [92, 100], r: [148, 96], m: [122, 146], w: 62, h: 60, hair: "#8a4b1d" };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function Head({ f, o = 1, dots }: { f: Face; o?: number; dots?: boolean }) {
  const cx = (f.l[0] + f.r[0]) / 2, cy = (f.l[1] + f.m[1]) / 2;
  return (
    <g opacity={o}>
      <ellipse cx={cx} cy={cy - 12} rx={f.w + 4} ry={f.h} fill={f.hair} />
      <ellipse cx={cx} cy={cy} rx={f.w} ry={f.h} fill="#f0c29b" stroke="#161513" strokeWidth={2} />
      {[f.l, f.r].map((e, i) => <circle key={i} cx={e[0]} cy={e[1]} r={6} fill="#161513" />)}
      <path d={`M ${f.m[0] - 16} ${f.m[1]} q 16 14 32 0`} fill="none" stroke="#161513" strokeWidth={4} strokeLinecap="round" />
      {dots && [f.l, f.r, f.m].map((p, i) => <circle key={i} cx={p[0]} cy={p[1] + (i === 2 ? 6 : 0)} r={9} fill="none" stroke="#e8449a" strokeWidth={3} />)}
    </g>
  );
}
export function MorphPointsVisual() {
  const [t, setT] = useState(50);
  const [match, setMatch] = useState(false);
  const k = t / 100, p = (a: [number, number], b: [number, number]): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  const c = (i: number) => Math.round(mix(parseInt(F1.hair.slice(1 + i * 2, 3 + i * 2), 16), parseInt(F2.hair.slice(1 + i * 2, 3 + i * 2), 16), k));
  const mid: Face = { l: p(F1.l, F2.l), r: p(F1.r, F2.r), m: p(F1.m, F2.m), w: mix(F1.w, F2.w, k), h: mix(F1.h, F2.h, k), hair: `rgb(${c(0)},${c(1)},${c(2)})` };
  const ghost = !match && t > 8 && t < 92;
  return (
    <div className="viz">
      <VizHead title="from one face to another" how={<>Slide from the first face to the second. Then switch on <Tip tip="Points with a meaning that you can find on every face: the corner of an eye, the tip of the nose. Tools can find hundreds of them.">landmarks</Tip> and slide again.</>} />
      <svg viewBox="0 0 220 210" className="vx-svg" style={{ maxWidth: 340 }} role="img" aria-label="Face morph">{match ? <Head f={mid} dots /> : <><Head f={F1} o={1 - k} /><Head f={F2} o={k} /></>}</svg>
      <label className="vx-row">first face <input type="range" min={0} max={100} value={t} onChange={(e) => setT(+e.target.value)} aria-label="how far between the faces" /> second face</label>
      <Toggle on={match} set={setMatch}>match eyes to eyes and mouth to mouth first</Toggle>
      <Narrator k={`${match}${ghost}`} tone={match ? "good" : ghost ? "bad" : "info"}>
        {match ? "Each point travels to its partner, and the colours blend along the way. Halfway, it's still one believable face." : ghost ? "Four eyes and two mouths. Fading one picture into another gives you ghosts, because the features aren't in the same place." : "Slide to the middle to see the problem."}
      </Narrator>
    </div>
  );
}
