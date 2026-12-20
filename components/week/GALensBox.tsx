import type { GALens } from "@/content/types";
import { Rich } from "../Rich";

/** "What could this be teaching?" — folded by default so students reflect first. */
export function GALensBox({ lens }: { lens: GALens }) {
  const sides = [
    { key: "student", icon: "🎓", label: "As a student", body: lens.student },
    { key: "world", icon: "💼", label: "In the real world", body: lens.world },
  ] as const;
  return (
    <section className="gaq-lens" aria-labelledby="lens-title">
      <div className="gaq-label">
        <span className="tag pink">WHAT IT COULD BE TEACHING</span>
        <span className="hand muted">one guess from each side</span>
      </div>
      <p className="gaq-lens-reflect">
        <strong>Try this first:</strong> before you open our guess, jot down in your notes above what <em>you</em> think this question was
        trying to teach you, and where it might matter outside the course. Then compare.
      </p>
      <details className="gaq-lens-fold">
        <summary id="lens-title">Show our guess</summary>
        <div className="gaq-lens-grid">
          {sides.map((s) => (
            <div key={s.key} className={`gaq-lens-card ${s.key}`}>
              <div className="eyebrow"><span aria-hidden>{s.icon}</span> {s.label}</div>
              <p className="gaq-lens-point"><Rich text={s.body.point} /></p>
              <p className="gaq-lens-eg"><span className="mono">e.g.</span> <Rich text={s.body.example} /></p>
            </div>
          ))}
        </div>
      </details>
      <p className="gaq-lens-note faint">
        ⚠ These are classmates’ guesses, written with AI help — not the course team’s stated aims. They may be incomplete or simply wrong, and
        there’s rarely one “right” lesson. Your own reflection counts for more than ours.
      </p>
    </section>
  );
}
