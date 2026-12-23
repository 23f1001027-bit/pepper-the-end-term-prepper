import type { Source } from "@/content/types";

/** Where an explanation or answer can be checked. */
export function Sources({ items, label = "Sources" }: { items: Source[]; label?: string }) {
  if (!items.length) return null;
  return (
    <p className="sources">
      <span className="mono sources-label">{label}</span>
      {items.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>
      ))}
    </p>
  );
}
