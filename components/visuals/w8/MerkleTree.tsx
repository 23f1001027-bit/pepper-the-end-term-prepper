"use client";
import { useEffect, useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";
import { fnv, sha256 } from "./sha";

const START = ["Asha paid 50", "Ben paid 20", "Chitra paid 75", "Dev paid 10"];
const short = (h: string) => h.slice(0, 6);
type Tree = { leaf: string[]; mid: string[]; root: string };
const build = (h: (s: string) => string, d: string[]): Tree => {
  const leaf = d.map(h), mid = [h(leaf[0] + leaf[1]), h(leaf[2] + leaf[3])];
  return { leaf, mid, root: h(mid[0] + mid[1]) };
};
function useTree(d: string[]) {
  const [t, setT] = useState(() => build(fnv, d));
  const k = d.join("|");
  useEffect(() => {
    let live = true;
    void (async () => {
      const leaf = await Promise.all(d.map(sha256));
      const mid = await Promise.all([sha256(leaf[0] + leaf[1]), sha256(leaf[2] + leaf[3])]);
      const root = await sha256(mid[0] + mid[1]);
      if (live) setT({ leaf, mid, root });
    })();
    return () => { live = false; };
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  return t;
}

export function MerkleTreeVisual() {
  const [mode, setMode] = useState<"edit" | "prove">("edit");
  const [i, setI] = useState(2);
  const [tampered, setTampered] = useState(false);
  const orig = useTree(START);
  const now = useTree(START.map((s, n) => (tampered && mode === "edit" && n === i ? s + "0" : s)));
  const m = i < 2 ? 0 : 1, sib = i ^ 1;
  const cell = (label: string, hash: string, cls: string) => (
    <div className={`vx-step ${cls}`} style={{ minWidth: 0 }}><small>{label}</small><b className="mono" style={{ fontSize: ".78rem" }}>{short(hash)}</b></div>
  );
  const edited = mode === "edit" && tampered;
  const cls = (onPath: boolean, helper: boolean) => (edited ? (onPath ? "bad" : "") : mode === "prove" ? (helper ? "good" : onPath ? "on" : "off") : "");
  return (
    <div className="viz">
      <VizHead
        title="a log you can't quietly edit"
        how={<>Four payments. Each gets a{" "}
          <Tip tip="A short fingerprint of some data. Change one character and the fingerprint looks completely different.">hash</Tip>, then neighbours are hashed together until one is left: the <b>root</b>. Tap a payment, then try both modes.</>}
      />
      <Pick value={mode} set={(v) => { setMode(v); setTampered(false); }} options={[{ id: "edit", label: "① change an old entry" }, { id: "prove", label: "② prove an entry is in there" }]} />
      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ display: "grid" }}>{cell("root", now.root, edited ? "bad" : "on")}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>{[0, 1].map((x) => <div key={x} style={{ display: "grid" }}>{cell(x ? "3 + 4" : "1 + 2", now.mid[x], cls(x === m, x !== m))}</div>)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>{START.map((_, x) => <div key={x} style={{ display: "grid" }}>{cell(`#${x + 1}`, now.leaf[x], cls(x === i, x === sib))}</div>)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {START.map((s, x) => (
            <button key={x} type="button" className={`scenario ${x === i ? "on" : ""}`} aria-pressed={x === i} style={{ whiteSpace: "normal", padding: "6px 4px", fontSize: ".72rem", borderRadius: 8 }} onClick={() => { setI(x); setTampered(false); }}>
              {s}{edited && x === i ? "0" : ""}
            </button>
          ))}
        </div>
      </div>
      {mode === "edit" && <div className="vx-row"><button type="button" className="btn sm yellow" onClick={() => setTampered((t) => !t)}>{tampered ? "Undo" : `Sneak an extra 0 onto #${i + 1}`}</button></div>}
      <Narrator k={`${mode}${i}${tampered}`} tone={edited ? "bad" : mode === "prove" ? "good" : "info"}>
        {edited ? `The root was ${short(orig.root)} and now it's ${short(now.root)}. Everyone who saved the old root can tell the log was changed. The red boxes show how one edit travels all the way up.`
          : mode === "edit" ? `The root is ${short(now.root)}. It stands for all four payments at once. Now try cheating.`
          : `To prove #${i + 1} is in the log, you only need the 2 green hashes. Combine them with your own, and if you end up at the root everyone knows, it's really there. A log of a million entries needs about 20, not a million.`}
      </Narrator>
    </div>
  );
}
