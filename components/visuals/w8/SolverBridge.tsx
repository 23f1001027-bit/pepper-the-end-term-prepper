"use client";
import { useMemo, useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

// 4 talks, 3 rooms, small enough to try every possible plan (3^4 = 81) right here in the page.
const TALKS = ["Asha", "Ben", "Chitra", "Dev"];
const ROOMS = ["Hall", "Lab", "Attic"];
const COST = [[2, 5, 6], [1, 4, 7], [3, 4, 9], [2, 6, 4]];
type Cap = "none" | "atmost" | "exactly";
const CAPS: { id: Cap; label: string }[] = [
  { id: "none", label: "(rule left out)" },
  { id: "atmost", label: "count ≤ 2" },
  { id: "exactly", label: "count = 2" },
];
const PLANS = Array.from({ length: 81 }, (_, n) => [0, 1, 2, 3].map((i) => Math.floor(n / 3 ** i) % 3));
const counts = (p: number[]) => ROOMS.map((_, r) => p.filter((x) => x === r).length);
const cost = (p: number[]) => p.reduce((s, r, t) => s + COST[t][r], 0);
const capOk = (p: number[], c: Cap) => c === "none" || counts(p).every((n) => (c === "atmost" ? n <= 2 : n === 2));
const apart = (p: number[]) => p[0] !== p[1];

export function SolverBridgeVisual() {
  const [cap, setCap] = useState<Cap>("none");
  const [sep, setSep] = useState(false);
  const { ok, best } = useMemo(() => {
    const ok = PLANS.filter((p) => capOk(p, cap) && (!sep || apart(p)));
    return { ok, best: ok.reduce<number[] | null>((b, p) => (!b || cost(p) < cost(b) ? p : b), null) };
  }, [cap, sep]);
  const real = best ? { cap: capOk(best, "atmost"), sep: apart(best) } : null;
  const good = !!real?.cap && real.sep;
  return (
    <div className="viz">
      <VizHead
        title="write the rules, let the solver search"
        how={<>The organiser says: <b>“No room gets more than two talks, and please keep Asha and Ben apart.”</b> Turn that into exact rules. A small{" "}
          <Tip tip="A program that searches for an answer obeying every rule you give it. This one simply tries all 81 plans.">solver</Tip>{" "}
          then finds the cheapest plan that follows <b>your version</b>.</>}
      />
      <div className="vx-box"><span className="vx-h">talks in each room</span><Pick mono value={cap} set={setCap} options={CAPS} /></div>
      <Toggle on={sep} set={setSep}><code>room(Asha) ≠ room(Ben)</code></Toggle>
      <div className="vx-cols">
        <div className={`vx-box ${best ? "" : "bad"}`}>
          <span className="vx-h">solver says · {ok.length} of 81 plans fit</span>
          {best ? <>{ROOMS.map((r, i) => <span key={r} style={{ fontSize: ".86rem" }}><b>{r}:</b> {TALKS.filter((_, t) => best[t] === i).join(", ") || "empty"}</span>)}<b>cost {cost(best)}</b></> : <b>infeasible: no plan fits</b>}
        </div>
        <div className={`vx-box ${good ? "good" : "bad"}`}>
          <span className="vx-h">check against the organiser&apos;s words</span>
          {real ? <>
            <div className={`vx-check ${real.cap ? "ok" : "no"}`}><span className="mk">{real.cap ? "✓" : "✗"}</span><span>no more than two per room</span></div>
            <div className={`vx-check ${real.sep ? "ok" : "no"}`}><span className="mk">{real.sep ? "✓" : "✗"}</span><span>Asha and Ben apart</span></div>
          </> : <small>There is no plan to check.</small>}
        </div>
      </div>
      <Narrator k={`${cap}${sep}`} tone={good ? "good" : "bad"}>
        {cap === "exactly" ? "“No more than two” became “exactly two”. Three rooms with exactly two talks each needs six talks, and there are only four. One wrong symbol, and the problem has no answer."
          : good ? `Now your rules match what was said, and this is the cheapest plan of all ${ok.length} that follow them. You can prove it, too: check each rule against the plan.`
          : cap === "none" && !sep ? `Cost ${cost(best!)} looks like a bargain, but only because both rules are missing. The solver did exactly what you wrote, not what the organiser meant.`
          : cap === "none" ? "They're apart, but one room is overbooked. The solver can't follow a rule you never gave it."
          : "Nobody is overbooked, but Asha and Ben share a room. Still one rule short."}
      </Narrator>
    </div>
  );
}
