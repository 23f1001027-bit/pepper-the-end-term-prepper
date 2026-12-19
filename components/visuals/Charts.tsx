"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "./kit";

const PALETTES = [
  { name: "Shades of one colour", tip: "Use for amounts that go in order — light = less, dark = more. Called a sequential palette.", c: ["#fff1d6", "#fdd49e", "#fc8d59", "#e34a33", "#b30000"], use: "for ordered amounts: 2%, 5%, 9%…" },
  { name: "Two colours meeting in the middle", tip: "Use when there's a meaningful middle, like 0 or average — one colour for below, another for above. Called diverging.", c: ["#2166ac", "#92c5de", "#f7f7f7", "#f4a582", "#b2182b"], use: "for above/below a middle: loss ↔ profit" },
  { name: "Different colours", tip: "Use for groups that have no order, like countries or teams. Called categorical.", c: ["#1b9e77", "#d95f02", "#7570b3", "#e7298a", "#66a61e"], use: "for groups with no order: teams, cities" },
];

export function ChartsVisual() {
  const [min, setMin] = useState(90);
  const a = 95, b = 100;
  const ha = a - min, hb = b - min;
  const looks = hb / ha;
  const H = 150;
  const honest = min === 0;
  return (
    <div className="viz viz-charts">
      <VizHead
        title="how a chart can exaggerate"
        how={<>Two shops sold <b>95</b> and <b>100</b> items. Drag the slider to change where the <Tip tip="The y-axis is the vertical scale on the left of a bar chart. Bars are drawn from wherever it starts.">y-axis</Tip> starts, and watch the gap.</>}
      />
      <div className="axis-demo">
        <div className="bars" style={{ height: H }}>
          <div className="axis-lbl mono" style={{ bottom: -2 }}>{min}</div>
          <div className="axis-lbl mono" style={{ bottom: H - 10 }}>100</div>
          <div className="bar" style={{ height: (ha / (100 - min)) * H }}><span className="mono">A·95</span></div>
          <div className="bar b" style={{ height: (hb / (100 - min)) * H }}><span className="mono">B·100</span></div>
        </div>
        <div className="axis-ctrl">
          <input type="range" min={0} max={94} value={min} onChange={(e) => setMin(Number(e.target.value))} aria-label="Y axis starts at" />
          <div className="mono">y-axis starts at <b>{min}</b></div>
          <div className="mono">B's bar looks <b className="big">{looks.toFixed(1)}×</b> as tall as A's</div>
          <div className="mono">really, B is only <b>1.05×</b> A</div>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn sm ghost" onClick={() => setMin(0)}>start at 0</button>
            <button className="btn sm ghost" onClick={() => setMin(94)}>start at 94</button>
          </div>
        </div>
      </div>
      <Narrator k={honest ? "h" : min > 80 ? "big" : "mid"} tone={honest ? "good" : looks > 2 ? "bad" : "info"}>
        {honest
          ? "Starting at 0, the bars are honest: B is just a little taller than A, which is the truth (100 vs 95)."
          : <>Starting at {min} cuts off the bottom of both bars, so the small 5-item difference fills most of the picture. B looks {looks.toFixed(1)}× bigger. The numbers are correct — the picture still misleads.</>}
      </Narrator>

      <div className="palettes">
        {PALETTES.map((p) => (
          <div key={p.name}>
            <div className="mono pal-h"><Tip tip={p.tip}>{p.name}</Tip></div>
            <div className="pal">{p.c.map((c) => <i key={c} style={{ background: c }} />)}</div>
            <div className="faint pal-use">{p.use}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
