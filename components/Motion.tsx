"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const GO = "pepper:roll-in";
/** How long the curtain takes to cover the screen. */
export const CLOSE_MS = 470;
/** Plays the pepper curtain. False if this person prefers less movement, so nothing will play. */
export const rollIn = () => !calm() && window.dispatchEvent(new Event(GO));

/** Each new page settles in with a short rise. Only opacity and position move, so it costs next to nothing. */
export function PageMotion({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const ref = useRef<HTMLElement>(null);
  const last = useRef(path);
  useLayoutEffect(() => {
    if (last.current === path) return; // the first page just appears
    last.current = path;
    if (calm() || path === "/" || document.querySelector(".curtain")) return;
    ref.current?.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
  }, [path]);
  return <main id="main" ref={ref}>{children}</main>;
}

const COVER_MS = 720; // long enough for the curtain to close and the pepper to be seen
const OPEN_MS = 620;
/** Falling bits: picture, left %, size, start delay in ms, spin. */
const BITS: [string, number, number, number, number][] = [
  ["slice-red-1", 6, 120, 0, 220], ["green-curl", 19, 130, 90, -160], ["slice-green-2", 33, 110, 30, 260], ["print-yellow", 60, 190, 60, -120],
  ["slice-red-2", 78, 130, 10, -240], ["red", 90, 90, 110, 150], ["slice-green-1", 48, 100, 150, 200],
];

/** From the landing page to the shelf: a red curtain rolls up with peppers tumbling over it, then opens on the shelf. */
export function PepperCurtain() {
  const path = usePathname();
  const [stage, setStage] = useState<"off" | "closing" | "opening">("off");
  const started = useRef(0);

  useEffect(() => {
    const go = () => { started.current = performance.now(); setStage("closing"); };
    window.addEventListener(GO, go);
    return () => window.removeEventListener(GO, go);
  }, []);

  useEffect(() => {
    if (stage === "off") return;
    if (stage === "opening") { const t = setTimeout(() => setStage("off"), OPEN_MS); return () => clearTimeout(t); }
    // Open once the shelf is there. If it's slow or never comes, don't leave anyone behind a curtain.
    const seen = performance.now() - started.current;
    const t = setTimeout(() => setStage("opening"), path === "/" ? 6000 : Math.max(0, COVER_MS - seen));
    return () => clearTimeout(t);
  }, [stage, path]);

  if (stage === "off") return null;
  return (
    <div className={`curtain ${stage}`} aria-hidden>
      <div className="curtain-sheet">
        <svg className="curtain-wave top" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 60V34C60 4 120 4 180 30S300 58 360 32 480 2 540 28 660 58 720 32 840 4 900 30s120 26 180 0 90-18 120-2v32z" /></svg>
        <svg className="curtain-wave bottom" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 0v26c60 30 120 30 180 4s120-28 180-2 120 30 180 4 120-30 180-4 120 28 180 2 120-26 180 0 90 18 120 2V0z" /></svg>
      </div>
      {BITS.map(([src, left, size, delay, spin]) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={`/art/${src}.webp`} alt="" className="curtain-bit" style={{ left: `${left}%`, width: `min(${size}px, ${size / 8}vw)`, animationDelay: `${delay}ms`, ["--spin" as string]: `${spin}deg` }} />
      ))}
      <div className="curtain-mid">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/red.webp" alt="" />
        <span className="word">Pepper</span>
      </div>
    </div>
  );
}
