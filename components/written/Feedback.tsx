"use client";
import { useMemo, useState } from "react";
import { Rich } from "../Rich";
import { Sources } from "../Sources";
import type { ETWritten } from "@/content/endterm/types";
import { PickTag, picked } from "../practice/Picked";
import { checkReply, fillPrompt, lettersIn, lettersMarks, review, type Note } from "@/lib/feedback";
import { SendToAI } from "./AskAI";
import { Blocks } from "./Blocks";

const ICON = { good: "✓", fix: "→", think: "?" };
const SAY = { good: "Good", fix: "To fix", think: "To think about" };
const Notes = ({ items }: { items: Note[] }) => (
  <ul className="wr-notes">
    {items.map((n, i) => <li key={i} className={n.ok}><i aria-label={SAY[n.ok]}>{ICON[n.ok]}</i><span><Rich text={n.text} /></span></li>)}
  </ul>
);

/** Runs a student's prompt the way it's marked: with a text it has never seen, in an AI of their choice. */
function PromptLab({ q, text }: { q: ETWritten; text: string }) {
  const p = q.check!.prompt!;
  const [at, setAt] = useState(0);
  const [replies, setReplies] = useState<Record<number, string>>({});
  const test = p.cases[at], reply = replies[at] ?? "";
  const res = useMemo(() => p.cases.map((c, i) => (replies[i]?.trim() ? checkReply(q, c, replies[i]) : null)), [p, q, replies]);
  return (
    <section className="wr-lab">
      <h4 className="serif">Run your prompt for real</h4>
      <p>This is the best test there is. Try your prompt on {p.cases.length} texts it has never seen, and paste the AI’s reply here to check it.</p>
      <div className="wr-tabs" role="group" aria-label="Test texts">
        {p.cases.map((_, i) => <button key={i} type="button" aria-pressed={at === i} onClick={() => setAt(i)}>Test {i + 1}{res[i] && <b>{res[i]!.right ? " ✓" : " ✗"}</b>}</button>)}
      </div>
      <pre className="wr-code light"><code>{test.input}</code></pre>
      <ol className="wr-steps">
        <li><span>Your prompt, with this text in the hole, goes to a <strong>new</strong> chat:</span><SendToAI id={`${q.id}-lab`} label="Run my prompt" text={() => fillPrompt(text, p.hole, test.input)} /></li>
        <li>
          <label htmlFor={`${q.id}-reply`}>Paste the AI’s whole reply here:</label>
          <textarea id={`${q.id}-reply`} className="wr-reply" value={reply} spellCheck={false} maxLength={6000} onChange={(e) => setReplies((r) => ({ ...r, [at]: e.target.value }))} placeholder="{ … }" />
        </li>
      </ol>
      {res[at] && <><p className="wr-lab-res" role="status"><strong>{res[at]!.right ? "This one came back right." : "This one needs work."}</strong></p><Notes items={res[at]!.notes} /></>}
      <p className="faint">AIs differ, and the same prompt can give two different replies. If a test fails now and then, make that rule clearer. Replies aren’t saved.</p>
    </section>
  );
}

/** Everything about one written answer: automatic comments, a good answer, and the student's own marks. */
export function Feedback({ q, text, own, onOwn }: { q: ETWritten; text: string; own?: (number | null)[]; onOwn: (m: (number | null)[]) => void }) {
  const fb = useMemo(() => review(q, text), [q, text]);
  const empty = !text.trim();
  if (q.answer) {
    const got = lettersMarks(q, text), ok = got === q.marks, mine = lettersIn(text);
    const off = mine.filter((x) => !q.answer!.includes(x)), left = q.answer.filter((x) => !mine.includes(x));
    return (
      <div className={`wr-fb ${ok ? "right" : ""}`}>
        <p className="wr-fb-top" role="status"><strong>{ok ? `Right! +${q.marks}` : `${got ? `Partly right: +${got} of ${q.marks}. ` : ""}The answer is ${q.answer.join(", ")}.`}</strong>{!ok && mine.length > 0 && <> {left.length > 0 && `You left out ${left.join(", ")}. `}{off.length > 0 && `${off.join(", ")} ${off.length > 1 ? "don’t" : "doesn’t"} belong. `}</>} <span className="faint">{q.kind === "trace" ? "Each right letter earns a share, and a wrong one cancels a right one." : "Each right letter earns a share, but one wrong letter means zero."}</span></p>
        <ul className="wr-opts">
          {q.options!.map((o) => { const y = q.answer!.includes(o.id); const st = picked(y, mine.includes(o.id), mine.length > 0); return <li key={o.id} className={st ? `pk pk-${st}` : ""}><b>{o.id}</b><div><p><Rich text={o.text} /><PickTag state={st} /></p><p className="wr-why"><strong>{y ? "✓ Holds up." : "✗ Doesn’t."}</strong> <Rich text={o.why} /></p></div></li>; })}
        </ul>
        <p className="et-take"><strong>Remember</strong> <Rich text={q.takeaway} /></p>
        <Sources items={q.sources} />
      </div>
    );
  }
  const marks = q.points!.map((_, i) => own?.[i] ?? null);
  const set = (i: number, v: number) => onOwn(marks.map((m, n) => (n === i ? (m === v ? null : v) : m)));
  const got = marks.reduce<number>((s, m) => s + (m ?? 0), 0), left = marks.filter((m) => m === null).length;
  return (
    <div className="wr-fb">
      <section>
        <h4 className="serif">What Pepper noticed</h4>
        <Notes items={fb.notes} />
        {fb.applied && !empty && <p className="wr-applied"><strong>With your edit:</strong> {fb.applied.before}<mark>{fb.applied.now}</mark>{fb.applied.after}</p>}
        <p className="faint">These comments come from simple checks in your browser, not from an AI or a teacher. They can miss things, or misread an unusual answer.</p>
      </section>
      {q.kind === "prompt" && !empty && text.includes(q.check!.prompt!.hole) && <PromptLab q={q} text={text} />}
      <section>
        <h4 className="serif">Mark it yourself <span className="wr-own">{got}/{q.marks}{left > 0 && <small> · {left} to go</small>}</span></h4>
        <ul className="wr-points">
          {q.points!.map((p, i) => (
            <li key={i}>
              <p><Rich text={p.text} />{fb.marks[i] !== null && <small> Pepper would give {fb.marks[i]}.</small>}</p>
              <div role="group" aria-label={`Marks for point ${i + 1}`}>
                {Array.from({ length: p.m + 1 }, (_, v) => <button key={v} type="button" aria-pressed={marks[i] === v} onClick={() => set(i, v)}>{v}</button>)}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <details className="wr-model"><summary>See one good answer</summary>
        <Blocks items={q.model!} />
        {q.notes && <Blocks items={q.notes} />}
        <p className="faint">Many other answers would do just as well.</p>
      </details>
      <p className="et-take"><strong>Remember</strong> <Rich text={q.takeaway} /></p>
      <Sources items={q.sources} />
    </div>
  );
}
