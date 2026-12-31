/** What happened to one option once the answers are out. "key" = a right option on a question that was skipped. */
export type Picked = "hit" | "missed" | "bad" | "key" | "";
export const picked = (right: boolean, on: boolean, answered: boolean): Picked => (right ? (on ? "hit" : answered ? "missed" : "key") : on ? "bad" : "");

const LABEL = { hit: "✓ You got this", missed: "○ You missed this", bad: "✗ Wrong pick", key: "✓ Right answer" };
export function PickTag({ state }: { state: Picked }) {
  return state ? <span className={`pk-tag pk-${state}`}>{LABEL[state]}</span> : null;
}

/** Jumps to every question that lost marks. */
export function FixLinks({ items, onJump }: { items: { id: string; n: number; partial: boolean }[]; onJump?: () => void }) {
  if (!items.length) return null;
  return (
    <nav className="fixlinks" aria-label="Questions that lost marks">
      <strong>Wrong or partly right</strong>
      {items.map((x) => <a key={x.id} href={`#${x.id}`} className={x.partial ? "partial" : "wrong"} onClick={onJump} aria-label={`Question ${x.n}, ${x.partial ? "partly right" : "wrong"}`}>{x.partial ? "½" : "✗"} Q{x.n}</a>)}
    </nav>
  );
}

/** Results in the order they're worth reading: lost marks first. */
export const GROUPS = [
  { id: "fix", title: "Wrong or partly right", has: ["wrong", "partial"] },
  { id: "skipped", title: "Skipped", has: ["unanswered"] },
  { id: "right", title: "Correct", has: ["correct"] },
];
