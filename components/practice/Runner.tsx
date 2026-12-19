"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePepper } from "../PepperProvider";
import { Rich, RichP } from "../Rich";
import { K } from "@/lib/progress";
import { CONTENT } from "@/content/registry";
import { BKToggle, OnScreenKeyboard, lockProps, useBrokenKeyboard } from "./BrokenKeyboard";
import { Palette } from "./Palette";
import { PaperControls, usePaper } from "./PaperControls";
import { TYPE_LABEL, minutesFor } from "./paper";

function Elapsed({ since, budget }: { since?: string; budget: number }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!since || now === null) return <span className="mono faint">⏱ --:--</span>;
  const s = Math.max(0, Math.floor((now - Date.parse(since)) / 1000));
  const over = s > budget * 60;
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  const txt = `${hh ? hh + ":" : ""}${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  return <span className={`mono timer ${over ? "over" : ""}`} title={`Suggested: ${budget} min`}>⏱ {txt} <span className="faint">/ {budget}m</span></span>;
}

export function PracticeRunner({ slug, n }: { slug: string; n: number }) {
  const wc = CONTENT[slug];
  const qs = wc.practice;
  const q = qs[n - 1];
  const total = qs.length;
  const { progress, setProgress, loaded } = usePepper();
  const { paper, start } = usePaper(slug, qs);
  const bk = useBrokenKeyboard();
  const key = K.pq(slug, q.id);
  const stored = progress[key]?.value as { answer?: unknown; flag?: boolean; bk?: boolean } | undefined;
  const locked = !!paper.submittedAt;
  const paperMarks = qs.reduce((s, x) => s + x.marks, 0);

  const [text, setText] = useState("");
  const [usedBK, setUsedBK] = useState(false);
  const hydrated = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<null | (() => void)>(null);
  const boxRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  useEffect(() => {
    if (loaded && !hydrated.current) {
      hydrated.current = true;
      if (q.type === "subjective" || q.type === "numeric") setText(typeof stored?.answer === "string" ? (stored.answer as string) : "");
      setUsedBK(!!stored?.bk);
      if (!paper.startedAt && !paper.submittedAt) start();
    }
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // Flush a pending text save when leaving the question.
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    pending.current?.();
  }, []);

  const save = (patch: Record<string, unknown>) => setProgress(key, { ...(stored ?? {}), ...patch });

  const onText = (v: string, viaBK: boolean) => {
    if (locked) return;
    setText(v);
    const bkFlag = usedBK || viaBK;
    if (viaBK && !usedBK) setUsedBK(true);
    if (timer.current) clearTimeout(timer.current);
    pending.current = () => { pending.current = null; save({ answer: v, bk: bkFlag || undefined }); };
    timer.current = setTimeout(() => pending.current?.(), 700);
  };

  const pick = (id: string) => {
    if (locked) return;
    if (q.type === "mcq") save({ answer: stored?.answer === id ? undefined : id });
    else if (q.type === "msq") {
      const cur = Array.isArray(stored?.answer) ? (stored!.answer as string[]) : [];
      save({ answer: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id].sort() });
    }
  };

  const clear = () => {
    if (locked) return;
    if (timer.current) clearTimeout(timer.current);
    pending.current = null;
    setText("");
    save({ answer: undefined });
  };

  const lockedTyping = bk.on && !locked;
  const prev = n > 1 ? `/w/${slug}/practice/${n - 1}` : null;
  const next = n < total ? `/w/${slug}/practice/${n + 1}` : null;

  return (
    <div className="runner">
      <div className="runner-main">
        <div className="runner-top">
          <div className="row">
            <span className="ticket"><span className="pixel">Q{String(n).padStart(2, "0")}</span><span className="mono">/{total}</span></span>
            <span className={`tag type-${q.type}`}>{TYPE_LABEL[q.type].short}</span>
            <span className="tag outline">{q.marks} mark{q.marks === 1 ? "" : "s"}</span>
            <span className="tag outline">{q.topic}</span>
          </div>
          <Elapsed since={paper.startedAt} budget={minutesFor(paperMarks)} />
        </div>

        {locked && (
          <div className="callout yellow" style={{ marginBottom: 14 }}>
            <strong>Paper submitted — answers are locked.</strong> <Link href={`/w/${slug}/practice/answers#${q.id}`}>See the answer to this one →</Link>
          </div>
        )}

        <article className="qcard">
          <p className="qtype-hint faint">{TYPE_LABEL[q.type].long}</p>
          <div className="qstem"><RichP items={q.stem} /></div>
          {q.code && (
            <figure className="codefig">
              <figcaption className="mono">{q.code.label}</figcaption>
              <pre><code>{q.code.text}</code></pre>
            </figure>
          )}

          {(q.type === "mcq" || q.type === "msq") && (
            <div className={`opts ${q.type}`} role={q.type === "mcq" ? "radiogroup" : "group"} aria-label="Options">
              {q.options.map((o) => {
                const sel = q.type === "mcq" ? stored?.answer === o.id : Array.isArray(stored?.answer) && (stored!.answer as string[]).includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    role={q.type === "mcq" ? "radio" : "checkbox"}
                    aria-checked={sel}
                    className={`opt ${sel ? "sel" : ""}`}
                    onClick={() => pick(o.id)}
                    disabled={locked}
                  >
                    <span className={`opt-mark ${q.type}`}>{o.id}</span>
                    <span className="opt-text"><Rich text={o.text} /></span>
                  </button>
                );
              })}
            </div>
          )}

          {q.type === "numeric" && (
            <div className="numeric-in">
              <input
                ref={(el) => { boxRef.current = el; }}
                className="input mono"
                value={text}
                placeholder={lockedTyping ? "use the number pad below" : "type a number"}
                onChange={(e) => onText(e.target.value.replace(/[^0-9eE.+\-,]/g, ""), false)}
                disabled={locked}
                aria-label="Your numeric answer"
                {...lockProps(lockedTyping)}
              />
              {q.unit && <span className="mono faint">{q.unit}</span>}
            </div>
          )}

          {q.type === "subjective" && (
            <div className="subj-in">
              <textarea
                ref={(el) => { boxRef.current = el; }}
                className="input"
                rows={7}
                value={text}
                maxLength={3000}
                placeholder={lockedTyping ? "Click into the box to place your cursor, then type with the on-screen keyboard…" : "Write your answer. Short, precise, keyword-rich."}
                onChange={(e) => onText(e.target.value, false)}
                disabled={locked}
                aria-label="Your written answer"
                {...lockProps(lockedTyping)}
              />
              <div className="subj-meta mono faint">
                <span>{(() => { const n = text.trim() ? text.trim().split(/\s+/).length : 0; return `${n} word${n === 1 ? "" : "s"}`; })()}</span>
                {usedBK && <span className="tag green sm">typed in broken keyboard mode</span>}
              </div>
            </div>
          )}

          {lockedTyping && (q.type === "subjective" || q.type === "numeric") && (
            <OnScreenKeyboard target={boxRef} value={text} onChange={(v) => onText(v, true)} numericOnly={q.type === "numeric"} />
          )}
        </article>

        <div className="runner-nav">
          <div className="row">
            {prev ? <Link className="btn ghost" href={prev}>← Prev</Link> : <span className="btn ghost disabled" aria-disabled>← Prev</span>}
            {!locked && <button type="button" className="btn ghost sm" onClick={clear}>Clear response</button>}
            {!locked && (
              <button type="button" className={`btn sm ${stored?.flag ? "lilac" : "ghost"}`} onClick={() => save({ flag: !stored?.flag || undefined })}>
                {stored?.flag ? "★ Marked for review" : "☆ Mark for review"}
              </button>
            )}
          </div>
          {next ? <Link className="btn yellow" href={next}>Save & next →</Link> : <Link className="btn yellow" href={`/w/${slug}/practice#submit`}>Review & submit →</Link>}
        </div>
      </div>

      <aside className="runner-side">
        <div className="card">
          <div className="eyebrow" style={{ marginBottom: 10 }}>Question palette</div>
          <Palette slug={slug} questions={qs} current={n} />
        </div>
        <div className="card" style={{ marginTop: 14 }}>
          <BKToggle compact />
        </div>
        <div className="card" style={{ marginTop: 14 }}>
          <PaperControls slug={slug} questions={qs} compact />
        </div>
        <p className="faint side-disclaimer">AI-generated practice. Not official. If something looks wrong, check the docs yourself.</p>
      </aside>
    </div>
  );
}
