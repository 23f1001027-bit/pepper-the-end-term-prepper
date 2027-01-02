"use client";
import Link from "@/components/Link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePepper } from "../PepperProvider";
import { PepperMark } from "../Logo";
import { Rich, RichP } from "../Rich";
import { SaveNudge } from "../SaveNudge";
import { Sources } from "../Sources";
import { useBrokenKeyboard } from "../practice/BrokenKeyboard";
import { hasAnswer } from "@/lib/progress";
import { lettersMarks } from "@/lib/feedback";
import { earned, verdict } from "@/lib/scoring";
import { TASKS } from "@/content/endterm/tasks";
import type { ETItem, ETPaper } from "@/content/endterm/types";
import { AnswerBox } from "../written/AnswerBox";
import { PickTag, picked } from "../practice/Picked";
import { AskAI } from "../written/AskAI";
import { Blocks } from "../written/Blocks";
import { Feedback } from "../written/Feedback";
import { useAnswers } from "../written/useAnswer";
import { LIMIT_S, CELL_LABEL, cellState, isWritten, mmss, secondsLeft, type Attempt, type CellState, type useAttempt } from "./attempt";
import { WrittenDisclaimer } from "./Disclaimer";
import { Rules } from "./Rules";
import { SwitchMode } from "./SwitchMode";
import { Calculator, RoughSheet } from "./Tools";

type Api = ReturnType<typeof useAttempt>;
type Pick = string[];
const toPick = (v: unknown): Pick => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []);
const same = (a: Pick, b: Pick) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
const STATES: CellState[] = ["unseen", "blank", "answered", "marked", "both"];

export function Exam({ paper, qs, cur, patch, submit, restart, minutes, home }: { paper: ETPaper; qs: ETItem[]; cur: Attempt; home: string; minutes: number } & Pick2) {
  const { user, guest, online, every, toast } = usePepper();
  const bk = useBrokenKeyboard();
  const exam = cur.mode === "exam";
  const i = Math.min(cur.at, qs.length - 1);
  const q = qs[i];
  const wq = isWritten(q) ? q : null, cq = isWritten(q) ? null : q;
  const kase = cq && paper.cases.find((c) => c.questions.includes(cq))!;
  const caseNo = kase ? paper.cases.indexOf(kase) + 1 : 0;
  const answers = useAnswers();
  const mine = wq ? answers.read(wq.id) : null;
  const saved = cq ? toPick(cur.a[q.id]) : [];
  const [pick, setPick] = useState<Pick>(saved);
  const [tool, setTool] = useState<null | "rough" | "calc">(null);
  const [dialog, setDialog] = useState<null | "rules" | "submit" | "leave" | "switch">(null);
  const [palette, setPalette] = useState(false);
  const [left, setLeft] = useState(() => secondsLeft(cur));
  const pane = useRef<HTMLDivElement>(null);
  const since = useRef(Date.now());
  const revealed = cur.checked.includes(q.id);
  /** Hands over whatever is still being typed, and returns it. */
  const flush = useRef<() => string>(() => "");
  const [looked, setLooked] = useState(mine?.t ?? ""); // the version of a written answer that the comments are about
  const fbTop = useRef<HTMLDivElement>(null);
  const keep = (text: string) => {
    if (!wq) return;
    answers.write(wq.id, { ...answers.read(wq.id), t: text });
    // The attempt itself only notes that there is an answer.
    patch((c) => { const a = { ...c.a }; if (text.trim()) a[wq.id] = "w"; else delete a[wq.id]; return { a }; });
  };
  const typed = () => { const t = wq ? flush.current() : ""; return { t, fresh: wq ? { [wq.id]: { ...answers.read(wq.id), t } } : undefined }; };
  const dirty = !same(pick, saved);

  useEffect(() => { setPick(saved); setLooked(mine?.t ?? ""); pane.current?.scrollTo(0, 0); }, [q.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Time on the current question since we last looked (a forgotten tab counts for ten minutes at most). */
  const spent = useCallback((c: Attempt) => {
    const s = Math.min(600, Math.round((Date.now() - since.current) / 1000));
    since.current = Date.now();
    const id = qs[Math.min(c.at, qs.length - 1)].id;
    return { ...c.t, [id]: (c.t[id] ?? 0) + s };
  }, [qs]);

  const goTo = (n: number, extra: (c: Attempt) => Partial<Attempt> = () => ({})) => {
    const to = Math.max(0, Math.min(qs.length - 1, n));
    typed();
    patch((c) => ({ ...extra(c), t: spent(c), at: to, seen: c.seen.includes(qs[to].id) ? c.seen : [...c.seen, qs[to].id] }));
    setPalette(false);
  };
  const store = (c: Attempt): Partial<Attempt> => {
    if (!cq) return {};
    const a = { ...c.a };
    if (pick.length) a[q.id] = q.type === "mcq" ? pick[0] : [...pick].sort();
    else delete a[q.id];
    return { a };
  };
  const jump = (n: number) => {
    if (exam && dirty) toast(`Q${i + 1}: your new pick wasn’t saved. Use “Save & next”.`, "⚠️");
    goTo(n);
  };
  const last = i === qs.length - 1;
  const saveNext = () => { goTo(i + 1, (c) => ({ ...store(c), mark: c.mark.filter((x) => x !== q.id) })); if (last) setDialog("submit"); };
  const markNext = () => {
    goTo(i + 1, (c) => ({ ...store(c), mark: c.mark.includes(q.id) ? c.mark : [...c.mark, q.id] }));
    if (last) toast("Marked. That was the last question.");
  };
  const choose = (id: string) => {
    if (revealed || !cq) return;
    const next = q.type === "mcq" ? (pick[0] === id ? [] : [id]) : pick.includes(id) ? pick.filter((x) => x !== id) : [...pick, id];
    setPick(next);
    // Practice keeps every click. The exam only keeps what you save, like the real portal.
    if (!exam) patch((c) => { const a = { ...c.a }; if (next.length) a[q.id] = q.type === "mcq" ? next[0] : [...next].sort(); else delete a[q.id]; return { a }; });
  };
  const clear = () => {
    setPick([]);
    patch((c) => { const a = { ...c.a }; delete a[q.id]; return { a, mark: c.mark.filter((x) => x !== q.id) }; });
  };
  const check = () => {
    const { t } = typed();
    patch((c) => ({ ...store(c), checked: c.checked.includes(q.id) ? c.checked : [...c.checked, q.id] }));
    if (!wq) return;
    setLooked(t);
    setTimeout(() => fbTop.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  const leaveFullscreen = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  const finish = () => { const { fresh } = typed(); const t = spent(cur); leaveFullscreen(); submit({ ...store(cur), t }, fresh); };

  const over = useRef(false); // started over: nothing from this attempt may reach the new one
  const change = (mode: Attempt["mode"]) => {
    typed(); // leaves the answer box with nothing to hand over later
    over.current = true;
    restart(mode, minutes);
    toast(mode === "exam" ? `Timed mode, from the start. You have ${minutes} minutes.` : "Practice mode, from the start.", mode === "exam" ? "⏱" : "✓");
  };

  // ---- clock ----
  const submitRef = useRef(submit);
  submitRef.current = submit;
  const curRef = useRef(cur);
  curRef.current = cur;
  const typedRef = useRef(typed);
  typedRef.current = typed;
  useEffect(() => {
    if (!exam) return;
    const tick = () => {
      const s = secondsLeft(curRef.current);
      setLeft(s);
      if (s <= 0) { leaveFullscreen(); const { fresh } = typedRef.current(); submitRef.current({ timeUp: true, t: spent(curRef.current) }, fresh); }
    };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [exam, spent]);
  const warned = useRef(false);
  useEffect(() => {
    if (exam && left <= 300 && left > 290 && !warned.current) { warned.current = true; toast("5 minutes left", "⏱"); }
  }, [exam, left, toast]);

  // ---- leaving ----
  useEffect(() => {
    const vis = () => { if (document.visibilityState === "hidden" && exam) patch((c) => ({ away: c.away + 1 })); };
    const unload = (e: BeforeUnloadEvent) => { if (guest) e.preventDefault(); };
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("beforeunload", unload);
    return () => { document.removeEventListener("visibilitychange", vis); window.removeEventListener("beforeunload", unload); };
  }, [exam, guest, patch]);
  useEffect(() => {
    const el = document.documentElement;
    const was = el.style.overflow;
    el.style.overflow = "hidden";
    return () => { el.style.overflow = was; };
  }, []);
  useEffect(() => () => { if (!over.current) patch((c) => ({ t: spent(c) })); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- keyboard shortcuts, unless the keyboard is "broken" ----
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if (dialog) { if (e.key === "Escape") setDialog(null); return; }
    if (e.key === "Escape") { setTool(null); setPalette(false); return; }
    if (bk.on || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("textarea,input,select")) return;
    const k = e.key.toUpperCase();
    if (k.length === 1 && cq?.options.some((o) => o.id === k)) choose(k);
    else if (e.key === "ArrowRight") saveNext();
    else if (e.key === "ArrowLeft") { if (i) jump(i - 1); }
    else if (k === "M") markNext();
    else return;
    e.preventDefault();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const fullscreen = () => (document.fullscreenElement ? leaveFullscreen() : document.documentElement.requestFullscreen?.().catch(() => toast("Full screen isn’t available here")));
  const states = qs.map((x) => cellState(cur, x.id));
  const count = (s: CellState) => states.filter((x) => x === s).length;
  const v = revealed && cq ? verdict(cq, cur.a[q.id]) : null;
  const locked = revealed && !!(cq || wq?.answer); // open answers can always be improved
  const firstWritten = qs.findIndex(isWritten);
  const cell = (x: ETItem, n: number) => {
    const res = cur.checked.includes(x.id) ? (isWritten(x) ? (x.answer && answers.read(x.id).t ? ((m) => (m === x.marks ? "correct" : m ? "partial" : "wrong"))(lettersMarks(x, answers.read(x.id).t)) : null) : verdict(x, cur.a[x.id])) : null;
    return (
      <button key={x.id} type="button" className={`cell ${states[n]} ${n === i ? "cur" : ""}`} aria-current={n === i || undefined} aria-label={`Question ${n + 1}, ${CELL_LABEL[states[n]].toLowerCase()}`} onClick={() => jump(n)}>
        {n + 1}{res && <em aria-hidden>{res === "correct" ? "✓" : res === "partial" ? "½" : "✗"}</em>}
      </button>
    );
  };

  return (
    <div className={`xm ${exam ? "is-exam" : "is-practice"}`}>
      <header className="xm-top">
        <span className="xm-logo" aria-hidden><PepperMark /></span>
        <div className="xm-title">
          <strong>{paper.title}</strong>
          <span>{exam ? "Timed exam" : "Practice mode"} · AI-generated, not official</span>
        </div>
        <div className="xm-tools">
          <button type="button" aria-pressed={tool === "calc"} onClick={() => setTool(tool === "calc" ? null : "calc")}><i aria-hidden>▦</i><span>Calculator</span></button>
          <button type="button" aria-pressed={tool === "rough"} onClick={() => setTool(tool === "rough" ? null : "rough")}><i aria-hidden>✎</i><span>Rough sheet</span></button>
          <button type="button" className="wide" onClick={() => setDialog("rules")}><i aria-hidden>i</i><span>Instructions</span></button>
          <button type="button" className="wide icon" onClick={fullscreen} aria-label="Full screen" title="Full screen"><i aria-hidden>⛶</i></button>
          {exam ? (
            <span className={`xm-clock ${left <= 300 ? "low" : ""}`} role="timer" aria-label="Time left"><small>Time left</small>{mmss(left)}</span>
          ) : (
            <span className="xm-clock calm"><small>No clock</small>∞</span>
          )}
        </div>
      </header>

      <div className="xm-body">
        <section className="xm-main">
          <div className="xm-qbar">
            <h1>Question {i + 1}<small>/{qs.length}</small></h1>
            <span className="xm-type">{wq ? `Written · ${TASKS[wq.kind].label.toLowerCase()} · up to ${wq.words} words` : q.type === "mcq" ? "Multiple choice · one correct" : "Multiple select · one or more correct"}</span>
            <span className="xm-marks"><b>+{q.marks}</b><b className="zero">−0</b></span>
            <button type="button" className="xm-palbtn" onClick={() => setPalette(true)}>▦ Palette</button>
          </div>

          <div className="xm-pane" ref={pane}>
            <div className="xm-col">
              {cq && <>
                <details className="xm-case" open key={kase!.id}>
                  <summary><span>Situation {caseNo} of {paper.cases.length}</span><strong>{kase!.title}</strong></summary>
                  <RichP items={kase!.setup} />
                </details>
                <div className="xm-stem"><RichP items={cq.stem} /></div>
                {cq.code && <pre className="xm-code"><code>{cq.code}</code></pre>}
                <p className="xm-hint">{q.type === "mcq" ? "Select one option" : "Select every correct option. Partial marks if you miss some, zero if you pick a wrong one."}</p>
                <div className="xm-opts" role={q.type === "mcq" ? "radiogroup" : "group"} aria-label="Options">
                  {cq.options.map((o) => {
                    const on = pick.includes(o.id), right = cq.answer.includes(o.id), st = revealed ? picked(right, on, pick.length > 0) : "";
                    return (
                      <div key={o.id} className={`xm-opt-wrap ${st && `pk pk-${st}`}`}>
                        <button type="button" role={q.type === "mcq" ? "radio" : "checkbox"} aria-checked={on} disabled={revealed} className={`xm-opt ${on ? "on" : ""}`} onClick={() => choose(o.id)}>
                          <span className={`xm-dot ${q.type}`} aria-hidden /><b>{o.id}.</b><span><Rich text={o.text} /></span>
                        </button>
                        {revealed && <p className="xm-why"><PickTag state={st} /><strong>{right ? "✓ Correct." : "✗ Not this."}</strong> <Rich text={o.why} /></p>}
                      </div>
                    );
                  })}
                </div>
                {revealed && (
                  <div className={`xm-reveal ${v}`} role="status">
                    <strong>{v === "correct" ? `Right! +${q.marks}` : v === "partial" ? `Partly right: +${earned(cq, cur.a[q.id])} of ${q.marks}. The answer is ${cq.answer.join(", ")}.` : v === "wrong" ? `Not quite. The answer is ${cq.answer.join(", ")}.` : `The answer is ${cq.answer.join(", ")}.`}</strong>
                    <p><Rich text={q.takeaway} /></p>
                    <Sources items={q.sources} />
                  </div>
                )}
              </>}
              {wq && (
                <>
                  <Blocks items={wq.setup} />
                  <div className="wr-task"><strong>Your task</strong><Blocks items={wq.task} /></div>
                  {wq.options && !revealed && <ul className="wr-opts">{wq.options.map((o) => <li key={o.id}><b>{o.id}</b><div><p><Rich text={o.text} /></p></div></li>)}</ul>}
                  {locked ? <div className="wr-given"><strong>Your answer</strong><p>{mine!.t || "Nothing yet."}</p></div> : <AnswerBox key={wq.id} initial={mine!.t} words={wq.words} onSave={keep} flush={flush} />}
                  {!exam && <AskAI q={wq} revealed={revealed} text={() => (locked ? mine!.t : flush.current())} />}
                  {!exam && !revealed && <WrittenDisclaimer short />}
                  {revealed && <div ref={fbTop} className="wr-fb-wrap"><Feedback q={wq} text={locked ? mine!.t : looked} own={mine!.m} onOwn={(m) => answers.write(wq.id, { ...answers.read(wq.id), t: flush.current() || mine!.t, m })} /></div>}
                </>
              )}
            </div>
          </div>

          {tool === "rough" && <RoughSheet slug={paper.slug} onClose={() => setTool(null)} />}
          {tool === "calc" && <Calculator onClose={() => setTool(null)} />}

          <footer className="xm-foot">
            <button type="button" className="xm-b mark" onClick={markNext}><span className="w">Mark for review & next</span><span className="n">Mark & next</span></button>
            {!revealed && cq && <button type="button" className="xm-b" onClick={clear} disabled={!pick.length && !saved.length}><span className="w">Clear response</span><span className="n">Clear</span></button>}
            {!exam && !locked && <button type="button" className="xm-b check" onClick={check}>{wq ? (revealed ? "Check it again" : wq.answer ? "Check answer" : "Get feedback") : pick.length ? "Check answer" : "Show answer"}</button>}
            <span className="spacer" />
            <button type="button" className="xm-b" onClick={() => jump(i - 1)} disabled={!i}><span className="w">Previous</span><span className="n">Prev</span></button>
            <button type="button" className="xm-b save" onClick={saveNext}>{last ? "Save & finish" : "Save & next"}</button>
          </footer>
        </section>

        <aside className={`xm-side ${palette ? "open" : ""}`} aria-label="Question palette">
          <div className="xm-who">
            <span className="av" aria-hidden>{(user?.name ?? "G")[0].toUpperCase()}</span>
            <div><strong>{user?.name ?? "Guest"}</strong><span>{guest ? "not being saved" : online ? (every ? "saved here, then to your account" : "saved to your account") : "offline, still trying to save"}</span></div>
            <button type="button" className="iconbtn sm xm-palclose" onClick={() => setPalette(false)} aria-label="Close the palette">✕</button>
          </div>
          <div className="xm-legend">
            {STATES.map((s) => <span key={s}><i className={`cell ${s}`}>{count(s)}</i>{CELL_LABEL[s]}</span>)}
          </div>
          <div className="xm-grid-wrap">
            <p className="faint">Choose a question</p>
            <div className="xm-grid">{qs.map((x, n) => (isWritten(x) ? null : cell(x, n)))}</div>
            {firstWritten >= 0 && <>{firstWritten > 0 && <p className="faint xm-grid-part">Written answers</p>}<div className="xm-grid">{qs.map((x, n) => (isWritten(x) ? cell(x, n) : null))}</div></>}
            <SaveNudge what="answers" compact />
          </div>
          <div className="xm-submit">
            <button type="button" className="btn ghost sm" onClick={() => setDialog("switch")}>⇄ Switch mode or restart</button>
            <button type="button" className="btn yellow" onClick={() => setDialog("submit")}>{exam ? "Submit exam" : "Finish & see results"}</button>
            <button type="button" className="linklike" onClick={() => setDialog("leave")}>{exam ? "Leave the exam" : "Take a break"}</button>
          </div>
        </aside>
        {palette && <button type="button" className="xm-shade" aria-label="Close the palette" onClick={() => setPalette(false)} />}

        {dialog && (
          <div className="modal-backdrop" role="presentation" onClick={() => setDialog(null)}>
            <div className="modal xm-dialog" role="dialog" aria-modal="true" aria-label={{ rules: "Instructions", submit: "Submit", leave: "Leave", switch: "Switch mode or restart" }[dialog]} onClick={(e) => e.stopPropagation()}>
              {dialog === "rules" && <><h2 className="serif">Instructions</h2><Rules mode={cur.mode} qs={qs} minutes={Math.round((cur.limit ?? LIMIT_S) / 60)} /><div className="row end"><button type="button" className="btn yellow" autoFocus onClick={() => setDialog(null)}>Back to the paper</button></div></>}
              {dialog === "switch" && <SwitchMode cur={cur} minutes={minutes} answered={qs.filter((x) => hasAnswer(cur.a[x.id])).length} onPick={change} onClose={() => setDialog(null)} />}
              {dialog === "submit" && (
                <>
                  <h2 className="serif">{exam ? "Submit the exam?" : "Finish this paper?"}</h2>
                  <ul className="xm-sum">
                    <li><b>{count("answered") + count("both")}</b> answered</li>
                    <li><b>{qs.filter((x) => !hasAnswer(cur.a[x.id])).length}</b> without an answer</li>
                    <li><b>{count("marked") + count("both")}</b> marked for review</li>
                    {exam && <li><b>{mmss(left)}</b> left</li>}
                  </ul>
                  <p className="muted">You can’t change answers after this. {firstWritten > 0 ? "You’ll see your score, the reasons, and feedback on your written answers." : firstWritten === 0 ? "You’ll see feedback on each answer, and mark the open ones yourself." : "You’ll see your score, the correct answers and the reason for each option."}</p>
                  <div className="row end"><button type="button" className="btn ghost" onClick={() => setDialog(null)}>Keep going</button><button type="button" className="btn yellow" autoFocus onClick={finish}>{exam ? "Submit" : "Finish"}</button></div>
                </>
              )}
              {dialog === "leave" && (
                <>
                  <h2 className="serif">{exam ? "Leave the exam?" : "Take a break?"}</h2>
                  <p>{exam ? "The clock keeps running while you’re away. If it runs out, the paper is submitted for you." : "Your place in the paper is kept."}{guest && <> <strong>You’re not signed in, so refreshing or closing the tab wipes this attempt.</strong></>}</p>
                  <div className="row end"><Link className="btn ghost" href={home} onClick={leaveFullscreen}>{exam ? "Leave" : "Go to all papers"}</Link><button type="button" className="btn yellow" autoFocus onClick={() => setDialog(null)}>Stay</button></div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
type Pick2 = { patch: Api["patch"]; submit: Api["submit"]; restart: Api["restart"] };
