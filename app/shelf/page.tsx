import { PAST_PAPER } from "@/content/endterm/meta";
import Link from "@/components/Link";
import { Shelf } from "@/components/Shelf";
import { BigCountdown } from "@/components/Countdown";
import { GuestOnly } from "@/components/GuestOnly";
import { SaveNudge } from "@/components/SaveNudge";
import { DailyQuip } from "@/components/DailyQuip";
import { Safe } from "@/components/SelfHeal";
import { Carlos } from "@/components/Carlos";


export const metadata = { title: "The shelf" };
export const revalidate = 3600; // the joke under the countdown changes every other day

export default function ShelfPage() {
  return (
    <>
      <section className="hero wrap">
        <div className="hero-paper sheet lined rise">
          <span className="tape tl" /><span className="tape tr pink" />
          <div className="hero-name">
            <span className="hand hero-my">this is</span>
            <div className="hero-box">
              <h1 className="word hero-title">Pepper</h1>
              <span className="tag green hero-t1">by ana × claude</span>
              <span className="tag hero-t2">think first</span>
              <span className="tag pink hero-t3">TDS · Sep 2026</span>
              <span className="tag blue hero-t4">end term prep</span>
            </div>
            <p className="mono hero-status"><span className="status-dot" /> studying for 10 Jan 2027 · in person · no GPT allowed</p>
          </div>
          <h2 className="hero-line">
            The end term exam is going to be spicy,<br className="wide-only" />{" "}
            but you&apos;re going to be <span className="squiggle">spicier!</span>
          </h2>
          <p className="hero-copy muted">
            A from-zero explainer and practice paper for each week, a place to reflect on every GA and project, and full
            end-term practice papers built around <strong>reasoning, not recall</strong>. There&apos;s space for your notes everywhere.
          </p>
          <div className="row hero-btns">
            <Link href="#shelf" className="btn">▶ Pick a week</Link>
            <Link href="/end-term" className="btn ghost">End-term practice</Link>
            <Link href="/prompt-kitchen" className="btn ghost">Prompt Kitchen</Link>
            <GuestOnly><Link href="/signin?next=/shelf" className="btn ghost">Sign in to save</Link></GuestOnly>
            <Link href="/how-to-use" className="btn ghost">How to use</Link>
          </div>
        </div>
        <figure className="polaroid hero-pol hero-pol-l rise d2" aria-hidden>
          <span className="tape tc" />
          <div className="pol-img pol-term"><span className="mono">$ cat notes.md</span><span className="mono">✓ curl -i</span><span className="mono">✓ git push</span></div>
          <figcaption>week 0, survived</figcaption>
        </figure>
        <figure className="polaroid hero-pol hero-pol-r rise d3" aria-hidden>
          <span className="tape tc blue" />
          <div className="pol-img pol-kbd">
            {"QWERTYUIOP".split("").map((k, i) => <i key={i} className={i === 3 || i === 7 ? "broken" : ""}>{k}</i>)}
          </div>
          <figcaption>broken keyboard mode</figcaption>
        </figure>
      </section>

      <section className="wrap pyq-wrap">
        <a className="pyq-card" href={PAST_PAPER} target="_blank" rel="noopener noreferrer">
          <span className="pyq-icon" aria-hidden>📝</span>
          <span className="pyq-text">
            <span className="tag red">REAL PAPER</span>
            <strong className="pyq-title">Try the previous term&apos;s end-term paper</strong>
            <span className="muted pyq-sub">The real thing, on quizpractice.space ↗ · an external site, not part of Pepper</span>
          </span>
          <span className="pyq-go" aria-hidden>→</span>
        </a>
      </section>

      <section className="wrap section" id="shelf">
        <div className="section-title">
          <h2>The shelf</h2>
          <span className="hand muted" style={{ fontSize: "1.3rem" }}>pick a title, press start →</span>
        </div>
        <SaveNudge />
        <Shelf />
      </section>

      <section className="wrap section">
        <div className="section-title"><h2>How a week plays</h2></div>
        <div className="steps">
          {[
            { n: "01", t: "Learn it from zero", d: "Short, plain-words explainers with pictures and one tiny quiz each. Must-knows first; the rest is optional.", c: "yellow" },
            { n: "02", t: "Sit a practice paper", d: "A gentle warm-up, then a few exam-style MCQs and MSQs. Short explanations at the end, with sources.", c: "blue" },
            { n: "03", t: "Reflect on the GA", d: "Every question has its own page in Reflections, with a space to write what you took from it.", c: "pink" },
            { n: "04", t: "Cook up some prompts", d: "Practise the subjective questions in the Prompt Kitchen: short lessons, then mini papers with feedback.", c: "yellow", href: "/prompt-kitchen", go: "Open the Prompt Kitchen" },
            { n: "05", t: "Leave a note", d: "Jot what you learnt next to anything. It autosaves as you type. Keep it private, or share it as a tip for classmates.", c: "green" },
          ].map((s, i) => (
            <div key={s.n} className={`step card rise d${i + 1}`}>
              <span className={`tag ${s.c}`}>STEP {s.n}</span>
              <h3>{s.t}</h3>
              <p className="muted">{s.d}</p>
              {"href" in s && s.href && <Link href={s.href} className="step-go">{s.go} →</Link>}
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section" id="endterm">
        <div className="boss-panel">
          <span className="tag red">FINAL BOSS</span>
          <h2 className="display boss-title">End term · Sun 10 Jan 2027</h2>
          <BigCountdown />
          <DailyQuip />
          <Safe><Carlos /></Safe>
        </div>
      </section>

      <section className="wrap section">
        <div className="grid-2">
          <div className="callout red">
            <div className="callout-title">⚠ Not official. Not even official practice.</div>
            <p>Every explainer and practice question here was <strong>written by Claude, an AI</strong>, at Ana's request, for good ol' self-initiated practice. Nobody from the course team or any expert has checked them, so some may still be wrong. If you doubt an answer, look it up in the docs yourself — <strong>don't ask an AI again</strong>.</p>
          </div>
          <div className="callout yellow">
            <div className="callout-title">✎ Notes are classmates' opinions</div>
            <p>Shared tips are subjective and unverified. Do your own research, thinking and homework. Don't take anything here as correct just because it's on a nice-looking website.</p>
          </div>
        </div>
      </section>
    </>
  );
}
