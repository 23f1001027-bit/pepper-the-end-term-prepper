"use client";
import { useMemo, useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const W = 320, H = 220, N = 70;
function rng(seed: number) { let x = seed; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; }
const d2 = (a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

function build() {
  const r = rng(42);
  const pts = Array.from({ length: N }, () => ({ x: 12 + r() * (W - 24), y: 12 + r() * (H - 24) }));
  // Each point links to its 3 nearest neighbours (both ways): a flattened cartoon of an HNSW graph.
  const links = pts.map(() => new Set<number>());
  pts.forEach((p, i) => {
    pts.map((q, j) => ({ j, d: d2(p, q) })).filter((o) => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 3)
      .forEach(({ j }) => { links[i].add(j); links[j].add(i); });
  });
  // Plus a few long-distance shortcuts, like HNSW's upper layers, so the walk can cross the map fast.
  for (let i = 0; i < N; i += 3) { const j = Math.floor(r() * N); if (j !== i) { links[i].add(j); links[j].add(i); } }
  return { pts, links };
}

export function VectorIndexVisual() {
  const { pts, links } = useMemo(build, []);
  const [q, setQ] = useState({ x: 250, y: 60 });
  const [mode, setMode] = useState<"flat" | "graph">("graph");
  const truth = pts.reduce((b, p, i) => (d2(p, q) < d2(pts[b], q) ? i : b), 0);

  // Greedy walk: from the entry point, keep moving to whichever neighbour is closer to the query.
  const path = [0];
  const checked = new Set<number>([0]);
  for (;;) {
    const cur = path[path.length - 1];
    let best = cur;
    for (const n of links[cur]) { checked.add(n); if (d2(pts[n], q) < d2(pts[best], q)) best = n; }
    if (best === cur) break;
    path.push(best);
  }
  const found = mode === "flat" ? truth : path[path.length - 1];
  const exact = found === truth;
  const comparisons = mode === "flat" ? N : checked.size;

  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setQ({ x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H });
  };
  return (
    <div className="viz">
      <VizHead
        title="find the nearest neighbour"
        how={<>Each dot is a stored vector. <b>Click anywhere</b> to drop a query ✚. Compare checking every dot with hopping along a{" "}
          <Tip tip="Approximate indexes like HNSW link each vector to a few neighbours. Search hops along links toward the query, checking only a small fraction.">graph of shortcuts</Tip>.</>}
      />
      <Pick value={mode} set={setMode} options={[{ id: "flat", label: "flat: check every vector" }, { id: "graph", label: "graph: hop between neighbours" }]} />
      <svg className="vx-svg" viewBox={`0 0 ${W} ${H}`} onClick={click} role="img" aria-label="Vectors as dots; click to place a query" style={{ cursor: "crosshair", maxWidth: 560 }}>
        {mode === "graph" && pts.map((p, i) => [...links[i]].filter((j) => j > i).map((j) => (
          <line key={`${i}-${j}`} x1={p.x} y1={p.y} x2={pts[j].x} y2={pts[j].y} stroke="var(--line-2)" strokeWidth={0.7} />
        )))}
        {mode === "flat" && pts.map((p, i) => <line key={i} x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke="var(--blue)" strokeOpacity={0.18} strokeWidth={0.7} />)}
        {mode === "graph" && path.slice(1).map((n, i) => (
          <line key={n} x1={pts[path[i]].x} y1={pts[path[i]].y} x2={pts[n].x} y2={pts[n].y} stroke="var(--pink)" strokeWidth={2.5} strokeLinecap="round" />
        ))}
        {pts.map((p, i) => {
          const seen = mode === "flat" || checked.has(i);
          return <circle key={i} className="vx-node" cx={p.x} cy={p.y} r={i === found ? 6 : i === truth ? 5 : 3.2}
            fill={i === found ? "var(--green)" : i === truth ? "var(--yellow)" : seen ? "var(--blue)" : "var(--ink-3)"}
            fillOpacity={seen || i === truth ? 1 : 0.35} stroke={i === found || i === truth ? "var(--ink)" : "none"} />;
        })}
        {mode === "graph" && <text x={pts[0].x + 7} y={pts[0].y - 6} fontSize={9} fill="var(--ink-2)" fontFamily="var(--f-mono)">start</text>}
        <g transform={`translate(${q.x} ${q.y})`} pointerEvents="none">
          <circle r={8} fill="var(--pink)" stroke="var(--ink)" strokeWidth={1.5} />
          <path d="M-4 0H4M0 -4V4" stroke="#fff" strokeWidth={2} />
        </g>
      </svg>
      <div className="vx-row">
        <span className="vx-pill">{comparisons} of {N} vectors checked</span>
        <span className={`vx-pill ${exact ? "good" : "warn"}`}>{exact ? "found the true nearest" : "close, but not the true nearest"}</span>
        <span className="faint mono" style={{ fontSize: ".68rem" }}><span style={{ color: "var(--green)" }}>●</span> found · <span style={{ color: "var(--yellow)" }}>●</span> true nearest · <span style={{ color: "var(--blue)" }}>●</span> checked</span>
      </div>
      <Narrator k={`${mode}${Math.round(q.x)}${Math.round(q.y)}`} tone={exact ? "good" : "info"}>
        {mode === "flat"
          ? `Flat search measured the distance to all ${N} vectors. Always exact, but with 10 million vectors it would do 10 million comparisons per query.`
          : exact
            ? `The walk took ${path.length - 1} hops and checked only ${comparisons} of ${N} vectors, yet still found the true nearest. At millions of vectors, that saving is huge.`
            : `The walk stopped where no neighbour was closer: a near miss. Approximate search trades this occasional miss for speed. Click elsewhere and try again.`}
      </Narrator>
    </div>
  );
}
