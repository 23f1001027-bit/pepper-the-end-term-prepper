"use client";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SHELF } from "@/content/shelf";
import { OUTLINE } from "@/content/outline.gen";
import type { ShelfItem } from "@/content/types";
import { CoverFront } from "./Covers";
import { usePepper } from "./PepperProvider";
import { reflectionStats, weekStats } from "@/lib/progress";

type Filter = "all" | "ga" | "project" | "exam";
const GROUP: Record<ShelfItem["kind"], string> = { ga: "Weeks", project: "Projects", exam: "Exams" };
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ga", label: "Weeks" },
  { id: "project", label: "Projects" },
  { id: "exam", label: "Exams" },
];

export function Shelf() {
  const router = useRouter();
  const { progress, notes } = usePepper();
  /** Weeks track learning; projects and the ROE only have reflections. */
  const pctOf = (slug: string) => {
    const w = OUTLINE[slug];
    if (!w) return null;
    const st = weekStats(w, progress);
    if (st.total) return st.pct;
    const r = reflectionStats(w, progress, notes);
    return r.total ? r.done / r.total : null;
  };
  const [filter, setFilter] = useState<Filter>("all");
  const items = useMemo(() => SHELF.filter((s) => filter === "all" || s.kind === filter), [filter]);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const caseRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => setActive(0), [filter]);

  const center = useCallback((i: number, smooth = true) => {
    const track = trackRef.current;
    const el = caseRefs.current[i];
    if (!track || !el) return;
    // wait a frame for the width transition to start, then centre
    requestAnimationFrame(() => {
      const target = el.offsetLeft + 125 - track.clientWidth / 2;
      track.scrollTo({ left: Math.max(0, target), behavior: smooth ? "smooth" : "auto" });
    });
  }, []);

  useEffect(() => center(active), [active, center]);

  const item = items[active] ?? items[0];
  const pct = item ? pctOf(item.slug) : null;

  const open = (it: ShelfItem) => {
    if (it.slug === "endterm") router.push("/end-term");
    else if (it.status === "available") router.push(`/w/${it.slug}`);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter" && item) open(item);
  };

  useEffect(() => caseRefs.current[active]?.focus({ preventScroll: true }), [active]);

  return (
    <section className="cabinet" data-tour="shelf" aria-label="The shelf: every week, project and exam">
      <div className="cabinet-top">
        <span className="mono cab-label">SHELF / 棚</span>
        <div className="tabs cab-tabs" role="group" aria-label="Filter the shelf">
          {FILTERS.map((f) => (
            <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              <span>{f.label}</span>
            </button>
          ))}
        </div>
        <span className="mono cab-label right">{SHELF.filter((s) => s.status === "available").length} / {SHELF.length} STOCKED</span>
      </div>

      <div className="track-wrap">
        <div className="track" ref={trackRef} onKeyDown={onKey} role="listbox" aria-label="Titles" aria-activedescendant={`case-${item?.slug}`}>
          <div className="track-pad" />
          {items.map((it, i) => {
            const isActive = i === active;
            const st = pctOf(it.slug);
            const divider = i > 0 && items[i - 1].kind !== it.kind;
            return (
              <Fragment key={it.slug}>
              {divider && (
                <div className="shelf-divider" aria-hidden>
                  <span className="mono">{GROUP[it.kind]}</span>
                </div>
              )}
              <button
                id={`case-${it.slug}`}
                ref={(el) => { caseRefs.current[i] = el; }}
                className={`case ${isActive ? "active" : ""} ${it.status}`}
                role="option"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                aria-label={`${it.kind === "ga" ? "Week " + it.spineNumber : it.spineLabel + " " + it.spineNumber}: ${it.title}${it.status === "soon" ? " (coming soon)" : ""}`}
                onClick={() => (isActive ? open(it) : setActive(i))}
                style={{ ["--sp" as string]: it.colors.spine, ["--spt" as string]: it.colors.spineText, ["--i" as string]: i }}
              >
                <span className="spine" aria-hidden>
                  <span className="spine-num pixel">{it.spineNumber}</span>
                  <span className="spine-kind mono">{it.spineLabel}</span>
                  <span className="spine-title">{it.title}</span>
                  <span className="spine-logo pixel">PPR</span>
                  {st !== null && <span className="spine-led" style={{ ["--p" as string]: `${Math.round(st * 100)}%` }} />}
                </span>
                <span className="front" aria-hidden={!isActive}>
                  <CoverFront item={it} />
                </span>
              </button>
              </Fragment>
            );
          })}
          <div className="track-pad" />
        </div>
        <div className="shelf-plank" aria-hidden />
      </div>

      {item && (
        <div className="cabinet-info" key={item.slug}>
          <button className="cab-arrow" onClick={() => setActive((a) => Math.max(0, a - 1))} disabled={active === 0} aria-label="Previous title">←</button>
          <div className="cab-detail">
            <div className="cab-title">{item.title}</div>
            <div className="cab-sub mono">
              {item.kind === "ga" ? `WEEK ${item.spineNumber}` : item.kind === "project" ? `PROJECT ${item.spineNumber}` : item.spineLabel} · {item.subtitle}
            </div>
            {item.schedule && <div className="cab-sched mono">{item.schedule}</div>}
            {pct !== null && (
              <div className="cab-progress">
                <div className="hud-bar sm" style={{ ["--p" as string]: `${Math.round(pct * 100)}%`, ["--c" as string]: "var(--yellow)" }} />
                <span className="mono">{Math.round(pct * 100)}% cleared</span>
              </div>
            )}
            <div className="cab-actions">
              {item.status === "available" ? (
                <button className="btn yellow" onClick={() => open(item)}>▶ Play</button>
              ) : (
                <span className="cab-soon mono">Not stocked yet — new titles land week by week.</span>
              )}
            </div>
          </div>
          <button className="cab-arrow" onClick={() => setActive((a) => Math.min(items.length - 1, a + 1))} disabled={active >= items.length - 1} aria-label="Next title">→</button>
        </div>
      )}
      <div className="cabinet-foot mono">
        <span>← → to browse · Enter to open</span>
        <span>by ana × claude · unofficial</span>
      </div>
    </section>
  );
}
