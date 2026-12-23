"use client";
import Link from "@/components/Link";
import { useMemo, useState } from "react";
import { SHELF, itemName } from "@/content/shelf";
import { OUTLINE } from "@/content/outline.gen";
import { reflectionStats } from "@/lib/progress";
import { usePepper } from "../PepperProvider";
import { Art } from "../Covers";

const PASTEL = ["sky", "rose", "peach", "lime", "lilac", "sun"];
const items = SHELF.filter((s) => OUTLINE[s.slug]);
const all = items.flatMap((it) => OUTLINE[it.slug].ga.map((q, i) => ({ slug: it.slug, name: itemName(it), n: i + 1, ...q })));

export function ReflectionsIndex() {
  const { progress, notes } = usePepper();
  const [q, setQ] = useState("");
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = useMemo(
    () => (words.length ? all.filter((x) => words.every((w) => `${x.name} ${x.title}`.toLowerCase().includes(w))) : []),
    [q], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <>
      <div className="refl-find">
        <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Find one of the ${all.length} questions…`} aria-label="Find a question" />
      </div>
      {words.length > 0 ? (
        <ul className="refl-hits" aria-live="polite">
          {hits.length === 0 && <li className="faint">Nothing matches “{q.trim()}”.</li>}
          {hits.map((h) => (
            <li key={h.slug + h.id}>
              <Link href={`/reflections/${h.slug}/${h.id}`}>
                <span className="mono faint">{h.name} · Q{h.n}</span>
                <strong>{h.title}</strong>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="refl-cards">
          {items.map((it, i) => {
            const st = reflectionStats(OUTLINE[it.slug], progress, notes);
            return (
              <Link key={it.slug} href={`/reflections/${it.slug}`} className={`refl-card ${PASTEL[i % PASTEL.length]}`} style={{ ["--r" as string]: `${[-1.4, 1, -0.6, 1.5][i % 4]}deg` }}>
                <span className="desk-tape" aria-hidden />
                <span className="refl-art" style={{ background: it.colors.bg, color: it.colors.fg }} aria-hidden><Art art={it.art} /></span>
                <span className="refl-meta">{itemName(it)}{it.kind === "ga" ? "" : it.slug === "roe" ? " · exam" : " · project"}</span>
                <strong className="refl-title">{it.title}</strong>
                <span className="refl-sub">{it.subtitle}</span>
                <span className="refl-foot">
                  <span>{st.total ? (st.done ? `${st.done} of ${st.total} done` : `${st.total} questions`) : it.kind === "ga" ? "coming soon" : "notes only"}</span>
                  <span>open ↗</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
