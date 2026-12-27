"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

/* ───────── CSS selectors ───────── */
const ITEMS = [
  { n: "Mug", cls: ["featured", "sale"], off: 15 }, { n: "Pen", cls: ["sale"], off: 5 }, { n: "Bag", cls: ["featured"], off: 0 },
  { n: "Lamp", cls: ["featured", "sale"], off: 25 }, { n: "Cap", cls: ["sale"], off: 10 }, { n: "Book", cls: [], off: 0 },
];
type Item = (typeof ITEMS)[number];
const has = (c: string) => (i: Item) => i.cls.includes(c);
const SEL: { id: string; f: (i: Item) => boolean; say: string }[] = [
  { id: ".sale", f: has("sale"), say: "Everything with the class `sale`, whatever other classes it has." },
  { id: ".featured.sale", f: (i) => has("featured")(i) && has("sale")(i), say: "No space: one element must carry both classes." },
  { id: ".featured .sale", f: () => false, say: "One space changed everything. It now means “a sale element inside a featured one”, and nothing here sits inside anything else." },
  { id: ".featured, .sale", f: (i) => has("featured")(i) || has("sale")(i), say: "A comma means “or”: either class will do." },
  { id: ".sale:not(.featured)", f: (i) => has("sale")(i) && !has("featured")(i), say: "`:not()` leaves some out: on sale, but not featured." },
];
export function CssPickerVisual() {
  const [id, setId] = useState(".sale");
  const s = SEL.find((x) => x.id === id)!;
  const hit = ITEMS.filter(s.f);
  return (
    <div className="viz">
      <VizHead title="point at the right things" how={<>Six products on a page. Choose a <Tip tip="A short pattern that picks elements on a page. CSS uses it for styling, and scripts use it for finding things.">selector</Tip> and see which ones it picks.</>} />
      <Pick mono value={id} set={setId} options={SEL.map((x) => ({ id: x.id, label: x.id }))} />
      <div className="vx-docs">
        {ITEMS.map((i) => (
          <div key={i.n} className={`vx-doc ${hit.includes(i) ? "pick" : "dim"}`}><b>{i.n}</b><code>class=&quot;{["item", ...i.cls].join(" ")}&quot;</code><br />{i.off ? `${i.off}% off` : "full price"}</div>
        ))}
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">matches</span><span className="vx-big">{hit.length}</span></div>
        <div className="vx-box"><span className="vx-h">their discounts added up</span><span className="vx-big">{hit.reduce((t, i) => t + i.off, 0)}</span></div>
      </div>
      <Narrator k={id} tone={hit.length ? "info" : "bad"}>{s.say.replace(/`/g, "")}</Narrator>
    </div>
  );
}

/* ───────── GROUP BY and variance ───────── */
const ROWS = [["Design", 40], ["Design", 60], ["Sales", 30], ["Sales", 50], ["Sales", 70], ["Support", 45]] as const;
const FN: { id: string; sql: string; f: (v: number[]) => number | null }[] = [
  { id: "count", sql: "COUNT(*)", f: (v) => v.length },
  { id: "avg", sql: "AVG(salary)", f: (v) => v.reduce((a, b) => a + b, 0) / v.length },
  { id: "pop", sql: "VAR_POP(salary)", f: (v) => ss(v) / v.length },
  { id: "samp", sql: "VAR_SAMP(salary)", f: (v) => (v.length > 1 ? ss(v) / (v.length - 1) : null) },
];
const ss = (v: number[]) => { const m = v.reduce((a, b) => a + b, 0) / v.length; return v.reduce((t, x) => t + (x - m) ** 2, 0); };
export function GroupByVisual() {
  const [group, setGroup] = useState(false);
  const [fn, setFn] = useState("avg");
  const F = FN.find((x) => x.id === fn)!;
  const keys = group ? ["Design", "Sales", "Support"] : ["everyone"];
  const vals = (k: string) => ROWS.filter((r) => !group || r[0] === k).map((r) => r[1] as number);
  const show = (x: number | null) => (x === null ? "NULL" : String(Math.round(x * 10) / 10));
  return (
    <div className="viz">
      <VizHead title="many rows in, one answer per pile" how={<>Six people, three teams. Switch on <b>GROUP BY</b>, then change what you ask for.</>} />
      <div className="vx-row"><Toggle on={group} set={setGroup}><code>GROUP BY team</code></Toggle></div>
      <Pick mono value={fn} set={setFn} options={FN.map((x) => ({ id: x.id, label: x.sql }))} />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">the table (salary in ₹ thousands)</span>
          <div className="vx-table-wrap"><table className="vx-table"><thead><tr><th>team</th><th>salary</th></tr></thead><tbody>{ROWS.map((r, i) => <tr key={i}><td>{r[0]}</td><td>{r[1]}</td></tr>)}</tbody></table></div></div>
        <div className="vx-box good"><span className="vx-h">the answer</span>
          <div className="vx-table-wrap"><table className="vx-table"><thead><tr><th>{group ? "team" : "all rows"}</th><th>{F.sql}</th></tr></thead><tbody>{keys.map((k) => <tr key={k}><td>{k}</td><td className={F.f(vals(k)) === null ? "none" : "win"}>{show(F.f(vals(k)))}</td></tr>)}</tbody></table></div>
          <small className="mono">SELECT {group ? "team, " : ""}{F.sql} FROM staff{group ? " GROUP BY team" : ""}</small></div>
      </div>
      <Narrator k={`${group}${fn}`}>
        {fn === "samp" ? (group ? "Sample variance divides by one less than the count. Support has only one person, and you can't measure spread with one value, so the database says NULL." : "Sample variance divides by 5, not 6. Use it when your rows are only some of the people you care about.")
          : fn === "pop" ? "Population variance divides by the full count. Use it when these rows are everyone. Compare it with VAR_SAMP: always a bit smaller."
          : group ? "Each team becomes one row. Six rows went in and three came out." : "Without GROUP BY, the whole table is one pile, so you get one answer."}
      </Narrator>
    </div>
  );
}

/* ───────── Networks ───────── */
const PEOPLE = { Asha: [60, 90], Ben: [60, 30], Chitra: [165, 90], Dev: [165, 25], Esha: [165, 155], Farhan: [270, 90], Gita: [345, 90] } as const;
type P = keyof typeof PEOPLE;
const LINKS: [P, P][] = [["Asha", "Ben"], ["Asha", "Chitra"], ["Chitra", "Dev"], ["Chitra", "Esha"], ["Chitra", "Farhan"], ["Farhan", "Gita"]];
const near = (p: P) => LINKS.filter((l) => l.includes(p)).map((l) => (l[0] === p ? l[1] : l[0]));
export function GraphWalkVisual() {
  const [asked, setAsked] = useState<P[]>([]);
  const known = new Set<P>(["Asha", ...asked.flatMap(near)]);
  const all = known.size === 7, out = asked.length >= 3 && !all;
  const ask = (p: P) => { if (known.has(p) && !asked.includes(p) && !all && !out) setAsked([...asked, p]); };
  return (
    <div className="viz">
      <VizHead title="find everyone in three lookups" how={<>You only know Asha. Tap a person to look up their friends. The number is their <Tip tip="How many connections a person (a node) has.">degree</Tip>. Can you uncover all 7 people in <b>3 lookups</b>?</>} />
      <svg viewBox="0 0 400 180" className="vx-svg" style={{ maxWidth: 540 }} role="group" aria-label="Friend network">
        {LINKS.filter(([a, b]) => asked.includes(a) || asked.includes(b)).map(([a, b]) => <line key={a + b} x1={PEOPLE[a][0]} y1={PEOPLE[a][1]} x2={PEOPLE[b][0]} y2={PEOPLE[b][1]} stroke="var(--ink)" strokeWidth={2} />)}
        {(Object.keys(PEOPLE) as P[]).map((p) => {
          const k = known.has(p), a = asked.includes(p), [x, y] = PEOPLE[p];
          return (
            <g key={p} role="button" tabIndex={k && !a ? 0 : -1} aria-label={k ? `Look up ${p}` : "Unknown person"} style={{ cursor: k && !a ? "pointer" : "default" }} onClick={() => ask(p)} onKeyDown={(e) => e.key === "Enter" && ask(p)}>
              <circle cx={x} cy={y} r={24} fill={a ? "var(--green)" : k ? "var(--yellow)" : "var(--paper-2)"} stroke="var(--ink)" strokeWidth={2} strokeDasharray={k ? undefined : "4 4"} />
              <text x={x} y={y + (k ? -1 : 5)} textAnchor="middle" fontSize={11} fontWeight={700} fill={k ? "#161513" : "var(--ink-3)"}>{k ? p : "?"}</text>
              {k && <text x={x} y={y + 12} textAnchor="middle" fontSize={10} fill="#161513">{near(p).length}</text>}
            </g>
          );
        })}
      </svg>
      <div className="vx-cols">
        <div className={`vx-box ${all ? "good" : ""}`}><span className="vx-h">people found</span><span className="vx-big">{known.size} of 7</span></div>
        <div className={`vx-box ${out ? "bad" : ""}`}><span className="vx-h">lookups used</span><span className="vx-big">{asked.length} of 3</span></div>
      </div>
      <div className="vx-row"><button type="button" className="btn sm ghost" onClick={() => setAsked([])}>↺ Start over</button></div>
      <Narrator k={asked.join()} tone={all ? "good" : out ? "bad" : "info"}>
        {all ? "Everyone found. You followed the well-connected people, and each lookup paid off." : out ? "Out of lookups. Somebody with only one connection told you almost nothing. Try the biggest number first."
          : !asked.length ? "Start with Asha, the only name you have." : asked.at(-1) === "Chitra" ? "Chitra knows 4 people. A well-connected person like this is called a hub." : asked.at(-1) === "Ben" ? "Ben only knows Asha, and you'd met Asha already. That lookup was wasted." : "New names appeared. Look at the numbers before you choose the next one."}
      </Narrator>
    </div>
  );
}

/* ───────── Pixels and grayscale ───────── */
const PX: [string, number, number, number][] = [["red", 255, 0, 0], ["green", 0, 255, 0], ["blue", 0, 0, 255], ["yellow", 255, 220, 0], ["pink", 255, 120, 180], ["teal", 0, 140, 140], ["white", 255, 255, 255], ["navy", 20, 20, 90]];
export function PixelGrayVisual() {
  const [mode, setMode] = useState<"colour" | "plain" | "weighted">("colour");
  const [at, setAt] = useState(0);
  const [jpeg, setJpeg] = useState(false);
  const wob = [3, -2, 4, -3, 2, -4, -1, 3];
  const conv = (i: number): [number, number, number] => {
    const [, r, g, b] = PX[i], d = jpeg ? wob[i] : 0;
    const c = (x: number) => Math.max(0, Math.min(255, Math.round(x + d)));
    if (mode === "colour") return [c(r), c(g), c(b)];
    const v = mode === "plain" ? (r + g + b) / 3 : (r * 299 + g * 587 + b * 114) / 1000;
    return [c(v), c(v), c(v)];
  };
  const [n, r, g, b] = PX[at], v = conv(at);
  return (
    <div className="viz">
      <VizHead title="a picture is a grid of numbers" how={<>Eight pixels, each made of red, green and blue from 0 to 255. Tap one, then turn the picture grey in two different ways.</>} />
      <Pick value={mode} set={setMode} options={[{ id: "colour", label: "colour" }, { id: "plain", label: "grey: plain average" }, { id: "weighted", label: "grey: weighted" }]} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, maxWidth: 360 }}>
        {PX.map((p, i) => <button key={p[0]} type="button" aria-label={`${p[0]} pixel`} onClick={() => setAt(i)} style={{ aspectRatio: "1.5", background: `rgb(${conv(i).join()})`, border: `3px solid ${at === i ? "var(--pink)" : "var(--ink)"}`, borderRadius: 6, cursor: "pointer" }} />)}
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">the {n} pixel started as</span><b className="mono">{r}, {g}, {b}</b></div>
        <div className={`vx-box ${jpeg ? "bad" : "good"}`}><span className="vx-h">saved as</span><b className="mono">{v.join(", ")}</b>{mode === "weighted" && <small className="mono">.299×{r} + .587×{g} + .114×{b}</small>}</div>
      </div>
      <Toggle on={jpeg} set={setJpeg}>save as <b>JPEG</b> instead of <b>PNG</b></Toggle>
      <Narrator k={`${mode}${jpeg}`} tone={jpeg ? "bad" : mode === "weighted" ? "good" : "info"}>
        {jpeg ? "JPEG makes files small by nudging the numbers a little (exaggerated here). Fine for holiday photos, wrong when every pixel must match. PNG keeps them exact."
          : mode === "plain" ? "Look at red, green and blue: a plain average gives all three the same grey, 85, so they can't be told apart."
          : mode === "weighted" ? "Eyes are most sensitive to green and least to blue, so green counts most. Now red, green and blue get three different greys."
          : "No magic here: change the numbers and you change the picture."}
      </Narrator>
    </div>
  );
}
