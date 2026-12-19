const LINES = [
  "Unofficial · made by classmates, for classmates",
  "Practice questions are AI-generated — some may be wrong",
  "Not official practice questions · do your own research",
  "No AI on this site · think it through yourself",
  "Community notes are subjective · verify before you trust",
];

export function Ribbon() {
  const all = [...LINES, ...LINES];
  return (
    <div className="ribbon" aria-label="Disclaimer">
      <div className="ribbon-track">
        {all.map((l, i) => (
          <span key={i} aria-hidden={i >= LINES.length}>{l}</span>
        ))}
      </div>
    </div>
  );
}
