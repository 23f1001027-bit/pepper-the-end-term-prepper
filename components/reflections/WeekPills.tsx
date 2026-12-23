"use client";
import Link from "@/components/Link";
import { useEffect, useRef } from "react";
import { SHELF, itemName } from "@/content/shelf";
import { OUTLINE } from "@/content/outline.gen";

const items = SHELF.filter((s) => OUTLINE[s.slug]);

/** Jump between weeks from anywhere inside Reflections. */
export function WeekPills({ current }: { current: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const el = box?.querySelector<HTMLElement>("[aria-current]");
    if (box && el) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.clientWidth) / 2;
  }, [current]);
  return (
    <nav className="pills" aria-label="Reflections by week">
      <div className="pills-in" ref={ref}>
        <Link href="/reflections">All</Link>
        {items.map((it) => (
          <Link key={it.slug} href={`/reflections/${it.slug}`} aria-current={it.slug === current ? "page" : undefined}>
            {it.slug === "roe" ? "ROE" : itemName(it)}
          </Link>
        ))}
      </div>
    </nav>
  );
}
