"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "./ui";

const SIZES = [
  { id: "s", w: 512, h: 512, label: "512 × 512" },
  { id: "m", w: 1024, h: 768, label: "1024 × 768" },
  { id: "l", w: 2048, h: 1536, label: "2048 × 1536" },
  { id: "xl", w: 4000, h: 3000, label: "4000 × 3000 (phone photo)" },
] as const;
type S = (typeof SIZES)[number]["id"];
// A common provider rule of thumb (others differ): shrink to fit 2048, then shortest side to 768,
// cut into 512-px tiles; ~170 tokens per tile + 85 base. "Low detail" = one small fixed-cost view.
function estimate(w: number, h: number, detail: "low" | "high") {
  if (detail === "low") return { w: 512, h: 512, cols: 1, rows: 1, tokens: 85 };
  let s = Math.min(1, 2048 / Math.max(w, h));
  let W = w * s, H = h * s;
  s = Math.min(1, 768 / Math.min(W, H));
  W = Math.round(W * s); H = Math.round(H * s);
  const cols = Math.ceil(W / 512), rows = Math.ceil(H / 512);
  return { w: W, h: H, cols, rows, tokens: 85 + 170 * cols * rows };
}

export function ImageTilesVisual() {
  const [size, setSize] = useState<S>("xl");
  const [detail, setDetail] = useState<"low" | "high">("high");
  const s = SIZES.find((x) => x.id === size)!;
  const e = estimate(s.w, s.h, detail);
  const box = 220, scale = box / Math.max(e.cols * 512, e.rows * 512);
  return (
    <div className="viz">
      <VizHead
        title="what an image costs in tokens"
        how={<>Pick an image size and a{" "}
          <Tip tip="Many vision APIs let you ask for a cheap low-detail look or a detailed one that splits the image into tiles.">detail level</Tip>. Numbers follow one provider's rough rule; others count differently.</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">original image</span><Pick value={size} set={setSize} mono options={SIZES.map((x) => ({ id: x.id, label: x.label }))} /></div>
        <div className="vx-box"><span className="vx-h">detail</span><Pick value={detail} set={setDetail} options={[{ id: "low", label: "low (quick look)" }, { id: "high", label: "high (read small text)" }]} /></div>
      </div>
      <div className="vx-cols">
        <div className="vx-box" style={{ justifyItems: "center" }}>
          <span className="vx-h" style={{ justifySelf: "start" }}>resized to {e.w} × {e.h} → {e.cols * e.rows} tile{e.cols * e.rows > 1 ? "s" : ""}</span>
          <svg viewBox={`0 0 ${box} ${box}`} width="100%" style={{ maxWidth: 240 }} role="img" aria-label={`${e.cols} by ${e.rows} tiles`}>
            <rect x={0} y={0} width={e.w * scale} height={e.h * scale} fill="color-mix(in srgb, var(--blue) 18%, transparent)" stroke="var(--ink)" strokeWidth={2} />
            {Array.from({ length: e.cols * e.rows }, (_, i) => {
              const c = i % e.cols, r = Math.floor(i / e.cols);
              return <rect key={i} x={c * 512 * scale} y={r * 512 * scale} width={512 * scale} height={512 * scale} fill="none" stroke="var(--pink)" strokeDasharray="4 3" strokeWidth={1.5} />;
            })}
          </svg>
          <span className="faint mono" style={{ fontSize: ".68rem" }}><span style={{ color: "var(--pink)" }}>┅</span> 512-px tiles · a partly filled tile still counts</span>
        </div>
        <div className="vx-box">
          <span className="vx-h">estimated input tokens</span>
          <span className="vx-big">{e.tokens.toLocaleString()}</span>
          <span className="faint" style={{ fontSize: ".78rem" }}>{detail === "high" ? `85 base + 170 × ${e.cols * e.rows} tiles` : "fixed cost, whatever the size"}</span>
          <span className="faint" style={{ fontSize: ".78rem" }}>≈ {Math.round(e.tokens * 0.75)} words of text</span>
        </div>
      </div>
      <Narrator k={`${size}${detail}`} tone={detail === "low" ? "good" : "info"}>
        {detail === "low"
          ? "Low detail is cheap and fine for “what is in this photo?”, but too blurry for small print like receipt totals."
          : s.w > 2048
            ? "A huge photo gets shrunk before tiling anyway, so sending it at full size mostly wastes upload time. Resize it yourself first."
            : "More tiles = more tokens. For thousands of images, picking the smallest size that still reads clearly saves real money."}
      </Narrator>
    </div>
  );
}
