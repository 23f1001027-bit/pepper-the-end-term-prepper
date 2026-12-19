import Link from "next/link";
import { Shelf } from "@/components/Shelf";
import { HomeStats } from "@/components/HomeStats";
import { BigCountdown } from "@/components/Countdown";
import { auth } from "@/auth";
import { ShutdownBanner } from "@/components/Shutdown";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await auth();
  const deleted = (await searchParams).deleted === "1";
  return (
    <>
      {deleted && (
        <div className="wrap" style={{ marginTop: 20 }}>
          <div className="callout green"><strong>Account deleted.</strong> Your email, name, notes, tips and progress have been permanently removed. Good luck on the end term! 🌶️</div>
        </div>
      )}
      <section className="hero wrap">
        <div className="hero-paper sheet lined rise">
          <span className="tape tl" /><span className="tape tr pink" />
          <div className="hero-name">
            <span className="hand hero-my">this is</span>
            <div className="hero-box">
              <h1 className="pixel hero-title">PEPPER</h1>
              <span className="tag green hero-t1">made by classmates</span>
              <span className="tag hero-t2">no ai zone</span>
              <span className="tag pink hero-t3">TDS · Sep 2026</span>
              <span className="tag blue hero-t4">end term prep</span>
            </div>
            <p className="mono hero-status"><span className="status-dot" /> studying for 10 Jan 2027 · in person · no GPT allowed</p>
          </div>
          <h2 className="hero-line">
            Spice up your end-term prep <span className="hero-emoji">🌶️</span><br />
            by thinking it through <span className="squiggle">yourself.</span>
          </h2>
          <p className="hero-copy muted">
            Every GA and project, week by week. A from-zero explainer for each, every question on its own page,
            and end-term-style practice papers built around <strong>reasoning, not recall</strong> — with a space for your notes everywhere.
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <Link href="#shelf" className="btn">▶ Pick a week</Link>
            {!session?.user && <Link href="/signin" className="btn ghost">Sign in for notes</Link>}
            <Link href="/about" className="btn ghost">Read the fine print</Link>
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

      <ShutdownBanner />

      <HomeStats />

      <section className="wrap section" id="shelf">
        <div className="section-title">
          <h2>The shelf</h2>
          <span className="hand muted" style={{ fontSize: "1.3rem" }}>pick a title, press start →</span>
        </div>
        <Shelf />
      </section>

      <section className="wrap section">
        <div className="section-title"><h2>How a week plays</h2></div>
        <div className="steps">
          {[
            { n: "01", t: "Learn it from zero", d: "Short, plain-words explainers with pictures and one tiny quiz each. Must-knows first; the rest is optional.", c: "yellow" },
            { n: "02", t: "Revisit every GA question", d: "Each question gets its own page, with a space to write what you took from it.", c: "pink" },
            { n: "03", t: "Sit a practice paper", d: "A gentle warm-up, then a few exam-style MCQs and MSQs. Short explanations at the end.", c: "blue" },
            { n: "04", t: "Leave a note", d: "Jot what you learnt next to anything. Keep it private, or share it as a tip for classmates.", c: "green" },
          ].map((s, i) => (
            <div key={s.n} className={`step card rise d${i + 1}`}>
              <span className={`tag ${s.c}`}>STEP {s.n}</span>
              <h3>{s.t}</h3>
              <p className="muted">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section" id="endterm">
        <div className="boss-panel">
          <div>
            <span className="tag red">FINAL BOSS</span>
            <h2 className="display boss-title">End term<br />Sun 10 Jan 2027</h2>
            <p>In person. No AI. Last term's paper (13 Sep 2026, forenoon) had <strong>30 questions · 39 marks · 90 minutes</strong>, mostly
              scenario-based MCQs and MSQs about judgement: reliability, security, data integrity and how LLMs fail.</p>
            <p className="faint mono" style={{ fontSize: ".75rem" }}>The format this term may differ. Check official announcements.</p>
          </div>
          <BigCountdown />
        </div>
      </section>

      <section className="wrap section">
        <div className="grid-2">
          <div className="callout red">
            <div className="callout-title">⚠ Not official. Not even official practice.</div>
            <p>Every practice question here was <strong>generated with AI</strong> for good ol' self-initiated practice, then reviewed by students. Some may still be wrong. If you doubt an answer, look it up in the docs yourself — <strong>don't ask an AI again</strong>.</p>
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
