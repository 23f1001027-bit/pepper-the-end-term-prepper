"use client";
import { useEffect, useState } from "react";
import { usePepper, type Votes } from "./PepperProvider";

export type Tip = Votes & { id: string; scope: string; body: string; author: string; updatedAt: string; mine: boolean };

const Thumb = ({ down = false, on }: { down?: boolean; on: boolean }) => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" style={down ? { transform: "scaleY(-1)" } : undefined} aria-hidden>
    <path d="M7 10.5 11 3c1.7 0 3 1.2 3 2.8V9h4.6c1.4 0 2.4 1.2 2.1 2.6l-1.3 6.6c-.2 1-1.1 1.8-2.1 1.8H7z" /><path d="M7 10.5H3.6V20H7" />
  </svg>
);

/** Thumbs up / down on a classmate's tip. One each, changeable. Nobody sees who voted, only the totals. */
export function TipVotes({ tip }: { tip: Tip }) {
  const { vote } = usePepper();
  const [v, setV] = useState<Votes>({ up: tip.up, down: tip.down, my: tip.my });
  const [busy, setBusy] = useState(false);
  useEffect(() => setV({ up: tip.up, down: tip.down, my: tip.my }), [tip.up, tip.down, tip.my]);

  const press = async (value: 1 | -1) => {
    if (busy) return;
    const next = v.my === value ? 0 : value;
    const before = v;
    setV({ up: v.up - +(v.my === 1) + +(next === 1), down: v.down - +(v.my === -1) + +(next === -1), my: next }); // show it straight away
    setBusy(true);
    setV((await vote(tip.id, next)) ?? before);
    setBusy(false);
  };
  const why = tip.mine ? "Your own tip: classmates do the voting" : undefined;
  return (
    <div className="votes" role="group" aria-label="Was this tip helpful?">
      <button type="button" className="vote up" aria-pressed={v.my === 1} disabled={tip.mine} onClick={() => press(1)} title={why ?? "Helpful"} aria-label={`Helpful, ${v.up}`}>
        <Thumb on={v.my === 1} /><span>{v.up}</span>
      </button>
      <button type="button" className="vote down" aria-pressed={v.my === -1} disabled={tip.mine} onClick={() => press(-1)} title={why ?? "Not helpful"} aria-label={`Not helpful, ${v.down}`}>
        <Thumb down on={v.my === -1} /><span>{v.down}</span>
      </button>
    </div>
  );
}
