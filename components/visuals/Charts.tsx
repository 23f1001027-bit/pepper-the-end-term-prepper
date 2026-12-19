"use client";
import { useState } from "react";

export function ChartsVisual() {
  const [min, setMin] = useState(90);
  const a = 95, b = 100;
  const ha = a - min, hb = b - min;
  const visual = hb / ha;
  const lie = (hb - ha) / ha / ((b - a) / a);
  const H = 150;
  return (
    <div className="viz viz-charts">
      <div className="viz-label mono">Interactive · drag the axis start and watch the lie grow</div>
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
          <div className="mono">B looks <b className="big">{visual.toFixed(2)}×</b> taller than A</div>
          <div className="mono">real ratio: <b>1.05×</b></div>
          <div className={`mono lie ${lie > 1.05 ? "bad" : "ok"}`}>lie factor ≈ <b>{lie.toFixed(1)}</b> {lie <= 1.05 ? "(honest ✓)" : ""}</div>
        </div>
      </div>
      <div className="palettes">
        <div><div className="mono pal-h">Sequential · ordered amounts</div><div className="pal">{["#fff1d6", "#fdd49e", "#fc8d59", "#e34a33", "#b30000"].map((c) => <i key={c} style={{ background: c }} />)}</div></div>
        <div><div className="mono pal-h">Diverging · around a midpoint</div><div className="pal">{["#2166ac", "#92c5de", "#f7f7f7", "#f4a582", "#b2182b"].map((c) => <i key={c} style={{ background: c }} />)}</div></div>
        <div><div className="mono pal-h">Categorical · unordered groups</div><div className="pal">{["#1b9e77", "#d95f02", "#7570b3", "#e7298a", "#66a61e"].map((c) => <i key={c} style={{ background: c }} />)}</div></div>
      </div>
      <div className="lum mono">
        Gray = <span style={{ color: "#e5484d" }}>0.2126·R</span> + <span style={{ color: "#1fa463" }}>0.7152·G</span> + <span style={{ color: "#2f5bea" }}>0.0722·B</span>
        <span className="lum-sw"><i style={{ background: "#00ff00" }} /><i style={{ background: "rgb(182,182,182)" }} /><span className="faint">pure green → bright gray</span></span>
        <span className="lum-sw"><i style={{ background: "#0000ff" }} /><i style={{ background: "rgb(18,18,18)" }} /><span className="faint">pure blue → nearly black</span></span>
      </div>
    </div>
  );
}
