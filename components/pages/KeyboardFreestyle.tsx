"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OnScreenKeyboard, type KeyOps } from "../practice/BrokenKeyboard";
import { KB_LINES } from "@/content/keyboard-lines";

// Results live only in this tab (sessionStorage) and vanish when it closes. Nothing is sent anywhere.
const RUNS = "pepper-kb-runs";

type Run = { wpm: number; acc: number; secs: number; chars: number; left: number };

function pickLines(n: number, avoid: string) {
  for (let tries = 0; tries < 20; tries++) {
    const pool = [...KB_LINES];
    const out: string[] = [];
    for (let i = 0; i < n; i++) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    const t = out.join(" ");
    if (t !== avoid) return t;
  }
  return KB_LINES[0];
}

const fmtTime = (s: number) => { const t = Math.round(s); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };

export function KeyboardFreestyle() {
  const [count, setCount] = useState<1 | 2>(1);
  const [target, setTarget] = useState("");
  const [typed, setTyped] = useState("");
  const [caret, setCaret] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [strokes, setStrokes] = useState({ keys: 0, good: 0, back: 0 });
  const [now, setNow] = useState(0);
  const [runs, setRuns] = useState<Run[]>([]);
  const [nudge, setNudge] = useState(false);
  const ops = useRef<KeyOps | null>(null);

  // pick the first line on the client only, so server and client render the same thing
  useEffect(() => {
    setTarget(pickLines(1, ""));
    try { setRuns(JSON.parse(sessionStorage.getItem(RUNS) ?? "[]")); } catch { /* ignore */ }
  }, []);

  const running = startedAt !== null && endedAt === null;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [running]);

  // The real keyboard is "broken" here: printable keys only earn a gentle reminder.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length === 1 || e.key === "Backspace") {
        const el = e.target as HTMLElement;
        if (el.closest("input, textarea, [contenteditable=true]")) return;
        if (e.key === " " && el.closest("button")) return; // let keyboard users press focused buttons
        e.preventDefault();
        setNudge(true);
        clearTimeout(timer);
        timer = setTimeout(() => setNudge(false), 1600);
      }
    };
    window.addEventListener("keydown", h);
    return () => { window.removeEventListener("keydown", h); clearTimeout(timer); };
  }, []);

  const reset = useCallback((nextTarget: string) => {
    setTarget(nextTarget);
    setTyped("");
    setCaret(0);
    setStartedAt(null);
    setEndedAt(null);
    setStrokes({ keys: 0, good: 0, back: 0 });
  }, []);

  const elapsed = startedAt === null ? 0 : ((endedAt ?? (now || startedAt)) - startedAt) / 1000;
  const correctChars = useMemo(() => {
    let c = 0;
    for (let i = 0; i < Math.min(typed.length, target.length); i++) if (typed[i] === target[i]) c++;
    return c;
  }, [typed, target]);
  const mins = elapsed / 60;
  const wpm = mins > 0.02 ? Math.round(correctChars / 5 / mins) : 0;
  const cpm = mins > 0.02 ? Math.round(strokes.keys / mins) : 0;
  const acc = strokes.keys ? Math.round((strokes.good / strokes.keys) * 100) : 100;
  const progress = target ? Math.min(1, correctChars / target.length) : 0;

  const finish = useCallback((final: string) => {
    const end = Date.now();
    setEndedAt(end);
    setNow(end);
    if (startedAt === null) return;
    const secs = (end - startedAt) / 1000;
    let good = 0;
    for (let i = 0; i < Math.min(final.length, target.length); i++) if (final[i] === target[i]) good++;
    const run: Run = {
      wpm: secs > 1 ? Math.round(good / 5 / (secs / 60)) : 0,
      acc: strokes.keys ? Math.round((strokes.good / strokes.keys) * 100) : 100,
      secs: Math.round(secs),
      chars: target.length,
      left: Math.max(final.length, target.length) - good,
    };
    setRuns((r) => {
      const next = [...r, run].slice(-20);
      try { sessionStorage.setItem(RUNS, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, [startedAt, strokes, target]);

  // wire the on-screen keyboard to this box
  useEffect(() => {
    const done = endedAt !== null;
    const begin = () => { if (startedAt === null) { const t = Date.now(); setStartedAt(t); setNow(t); } };
    ops.current = {
      insert: (ch) => {
        if (done || !target) return;
        begin();
        const next = typed.slice(0, caret) + ch + typed.slice(caret);
        const right = target[caret] === ch && typed.slice(0, caret) === target.slice(0, caret);
        setStrokes((s) => ({ ...s, keys: s.keys + 1, good: s.good + (right ? 1 : 0) }));
        setTyped(next);
        setCaret(caret + ch.length);
      },
      backspace: () => {
        if (done || caret === 0) return;
        setTyped(typed.slice(0, caret - 1) + typed.slice(caret));
        setCaret(caret - 1);
        setStrokes((s) => ({ ...s, back: s.back + 1 }));
      },
      enter: () => ops.current?.insert("\n"),
      tab: () => ops.current?.insert("\t"),
      left: () => !done && setCaret((c) => Math.max(0, c - 1)),
      right: () => !done && setCaret((c) => Math.min(typed.length, c + 1)),
      clear: () => { if (!done) { setTyped(""); setCaret(0); } },
    };
  }, [typed, caret, target, startedAt, endedAt]);

  // auto-score as soon as the line matches exactly
  useEffect(() => {
    if (target && typed === target && startedAt !== null && endedAt === null) finish(typed);
  }, [typed, target, startedAt, endedAt, finish]);

  const show = (ch: string) => (ch === " " ? "\u00a0" : ch === "\n" ? "↵" : ch === "\t" ? "⇥" : ch);
  const ended = endedAt !== null;
  const last = runs[runs.length - 1];
  const best = runs.length ? Math.max(...runs.map((r) => r.wpm)) : 0;
  const recent = runs.slice(-10);
  const maxBar = Math.max(10, ...recent.map((r) => r.wpm));
  const trend = (() => {
    if (runs.length < 4) return null;
    const k = Math.min(3, Math.floor(runs.length / 2));
    const avg = (xs: Run[]) => xs.reduce((s, r) => s + r.wpm, 0) / xs.length;
    return Math.round(avg(runs.slice(-k)) - avg(runs.slice(0, k)));
  })();

  return (
    <div className="kbf">
      <div className="kbf-controls row">
        <div className="tabs kbf-tabs" role="group" aria-label="Length">
          {([1, 2] as const).map((n) => (
            <button key={n} aria-pressed={count === n} onClick={() => { setCount(n); reset(pickLines(n, target)); }}>
              <span>{n === 1 ? "One line" : "Two lines"}</span>
            </button>
          ))}
        </div>
        <button className="btn sm" onClick={() => reset(pickLines(count, target))}>↻ New line</button>
        <button className="btn sm ghost" onClick={() => reset(target)} disabled={!startedAt}>Restart this one</button>
        {running && <button className="btn sm ghost" onClick={() => finish(typed)}>Stop &amp; score</button>}
      </div>

      <div className="kbf-stats" aria-live="polite">
        <div className="kbf-stat"><span className="eyebrow">Speed</span><strong className="pixel">{wpm}</strong><span className="mono faint">words / min</span></div>
        <div className="kbf-stat"><span className="eyebrow">Accuracy</span><strong className="pixel">{acc}%</strong><span className="mono faint">keys right first time</span></div>
        <div className="kbf-stat"><span className="eyebrow">Time</span><strong className="pixel">{fmtTime(elapsed)}</strong><span className="mono faint">starts on first key</span></div>
        <div className="kbf-stat"><span className="eyebrow">Keys / min</span><strong className="pixel">{cpm}</strong><span className="mono faint">{strokes.back} backspaces</span></div>
      </div>

      <div className={`card hard kbf-target ${ended ? "done" : ""}`}>
        <div className="kbf-bar" style={{ ["--p" as string]: `${Math.round(progress * 100)}%` }} aria-hidden />
        <div className="eyebrow">Type this</div>
        <p className="kbf-line" aria-label={target}>
          {target.split("").map((ch, i) => {
            const cls = i < typed.length ? (typed[i] === ch ? "ok" : "bad") : i === typed.length && !ended ? "cur" : "";
            return <span key={i} className={cls}>{show(ch)}</span>;
          })}
          {typed.length > target.length && <span className="bad extra">{typed.slice(target.length).split("").map(show).join("")}</span>}
        </p>
        <div className="eyebrow" style={{ marginTop: 14 }}>What you typed</div>
        <div className="kbf-typed mono" aria-label="Your typing">
          {typed.slice(0, caret).split("").map(show).join("")}
          {!ended && <span className="kbf-caret" aria-hidden />}
          {typed.slice(caret).split("").map(show).join("")}
          {!typed && <span className="faint">{ended ? "" : "click the keys below to start…"}</span>}
        </div>
        {nudge && <div className="kbf-nudge mono">Your keyboard is “broken” here — use the on-screen keys ↓</div>}
      </div>

      {ended && last && (
        <div className="callout green kbf-result">
          <div className="callout-title">{last.left === 0 ? "Done!" : "Scored."} {last.wpm} wpm · {last.acc}% accuracy · {fmtTime(last.secs)}</div>
          <p style={{ margin: 0 }}>
            {last.left > 0 ? `${last.left} character${last.left === 1 ? "" : "s"} were off or missing. ` : ""}
            {runs.length > 1 && last.wpm >= best ? "That’s your best this session. " : ""}
            Ready for another?
          </p>
          <button className="btn yellow sm" style={{ marginTop: 10 }} onClick={() => reset(pickLines(count, target))}>Next line →</button>
        </div>
      )}

      <OnScreenKeyboard ops={ops} hint="mouse/touch only · physical keys disabled" />

      <section className="section kbf-history">
        <div className="section-title">
          <h2>This session</h2>
          <span className="boxed-title">kept in this tab only · gone when you close it</span>
        </div>
        {runs.length === 0 ? (
          <p className="muted">Finish a line and your rounds show up here, so you can see if you’re getting quicker.</p>
        ) : (
          <div className="grid-2">
            <div className="card">
              <div className="eyebrow">Speed, last {recent.length} rounds</div>
              <div className="kbf-chart" role="img" aria-label={`Words per minute: ${recent.map((r) => r.wpm).join(", ")}`}>
                {recent.map((r, i) => (
                  <div key={i} className="kbf-col" title={`${r.wpm} wpm · ${r.acc}%`}>
                    <span className="mono">{r.wpm}</span>
                    <i style={{ height: `${Math.max(4, (r.wpm / maxBar) * 100)}%`, opacity: 0.35 + (r.acc / 100) * 0.65 }} />
                  </div>
                ))}
              </div>
              <p className="faint mono" style={{ fontSize: ".7rem", margin: "6px 0 0" }}>paler bar = lower accuracy</p>
            </div>
            <div className="card kbf-summary">
              <div><span className="eyebrow">Rounds</span><strong className="pixel">{runs.length}</strong></div>
              <div><span className="eyebrow">Best speed</span><strong className="pixel">{best} wpm</strong></div>
              <div><span className="eyebrow">Avg accuracy</span><strong className="pixel">{Math.round(runs.reduce((s, r) => s + r.acc, 0) / runs.length)}%</strong></div>
              <div>
                <span className="eyebrow">Trend</span>
                <strong className="pixel">{trend === null ? "—" : `${trend > 0 ? "+" : ""}${trend} wpm`}</strong>
                <span className="faint mono" style={{ fontSize: ".68rem" }}>{trend === null ? "needs 4 rounds" : "latest vs first rounds"}</span>
              </div>
              <button className="linkbtn" onClick={() => { setRuns([]); sessionStorage.removeItem(RUNS); }}>Clear session</button>
            </div>
          </div>
        )}
        <ul className="bk-tips" style={{ marginTop: 18 }}>
          <li><strong>Read ahead.</strong> Look at the next word while your hand moves to the current letter.</li>
          <li><strong>Accuracy first.</strong> Every backspace costs two clicks; slow and right is faster overall.</li>
          <li><strong>Caps vs Shift.</strong> Shift lasts one letter; Caps stays on until you turn it off.</li>
        </ul>
      </section>
    </div>
  );
}
