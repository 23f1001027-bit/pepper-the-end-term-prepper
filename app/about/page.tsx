import Link from "next/link";
import { BKToggle } from "@/components/practice/BrokenKeyboard";
import { ET_LABEL, SHUTDOWN_LABEL } from "@/lib/dates";
import { ReportLink } from "@/components/ReportIssue";

export const metadata = { title: "About & disclaimers" };

export default function About() {
  return (
    <div className="wrap narrow-wide about">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>read me before you trust me</span>
        <h1 className="display page-title">About Pepper</h1>
      </div>

      <div className="sheet lined about-sheet">
        <p className="lead">
          Pepper is a <strong>student-made, no-AI study room</strong> for the IITM BS <em>Tools in Data Science</em> course (Sep 2026 term), built to help us
          prep for the end-term on <strong>{ET_LABEL}</strong>.
          Every graded assignment, week by week, explained and turned into exam-style practice, plus the projects and ROE with a space for your notes.
        </p>
        <p>
          The idea is simple: in the exam hall there is no ChatGPT. So here there isn’t either. Read, think, poke the interactive diagrams, write notes in your own
          words, and test yourself under exam-like conditions.
        </p>
        <p>
          Everything you can read is open without an account. Signing in with a DS account adds notes, classmates’ tips and progress that follows you between devices.
        </p>
      </div>

      <div className="callout red" style={{ marginTop: 20 }} id="shutdown-short">
        <div className="callout-title">⏻ Pepper is temporary</div>
        <p style={{ margin: 0 }}>
          The community board and all public tips are deleted, and the whole site shuts down with all its data deleted, on <strong>{SHUTDOWN_LABEL}</strong>.{" "}
          <a href="#shutdown">Details below.</a>
        </p>
      </div>

      <section className="section" id="disclaimers">
        <div className="section-title"><h2>Disclaimers</h2></div>
        <div className="callout yellow">
          <strong>Not official.</strong> Pepper is not affiliated with, endorsed by, or reviewed by IIT Madras, the TDS instructors or the course team.
          The official course site, GA pages and announcements always win.
        </div>
        <div className="callout yellow" style={{ marginTop: 12 }}>
          <strong>Community notes are subjective.</strong> Public tips are fellow classmates’ notes — their understanding, their shortcuts, their mistakes.
          Do your own research, thinking and homework. Don’t blindly take anything here as correct and carry it into the end-term.
        </div>
        <div className="callout red strong-disclaimer" style={{ marginTop: 12 }}>
          <strong>The practice questions are NOT official practice questions.</strong> None of them. They were AI-generated for the sole purpose of good ol’
          self-initiated practice, modelled on the <em>style</em> of the May 2026 end-term — not its content. We vetted them carefully, but some may still be
          incorrect. If you have doubts, <strong>google it up yourself</strong>: read the docs, run the command, check the spec. <strong>Don’t ask AI again.</strong>
        </div>
        <div className="callout" style={{ marginTop: 12 }}>
          <strong>The course content belongs to the TDS course team.</strong> Pepper does not copy or paraphrase the TDS lessons or GA questions; they are used only
          as a map of what each week covers. Every explainer, diagram, GA summary and practice question here is written from scratch. For the real thing, follow the
          links to the official course pages and GA pages.
        </div>
        <div className="callout" style={{ marginTop: 12 }}>
          <strong>Found a mistake?</strong> Use the <ReportLink>Report an issue</ReportLink> button (bottom-right of every page) and add a screenshot if it helps.
        </div>
      </section>

      <section className="section" id="broken-keyboard">
        <div className="section-title"><h2>Why “broken keyboard mode”?</h2></div>
        <div className="grid-2">
          <div className="prose">
            <p>
              In the previous end-term, many students struggled with the essay-type questions — not for lack of knowledge, but because exam-centre
              keyboards were poor quality or outright broken. A lot of people had to fall back on the on-screen keyboard and click out every character.
            </p>
            <p>
              Broken keyboard mode rehearses that. Turn it on (here, or from any note box) and the note boxes can only be typed into with an
              on-screen keyboard. Your physical keyboard, paste and autocorrect are blocked there. And if a key is broken on exam day, tell the
              invigilator straight away.
            </p>
          </div>
          <div className="card hard"><BKToggle /></div>
        </div>
      </section>

      <section className="section" id="shutdown">
        <div className="section-title"><h2>Shutdown on 11 Jan 2027</h2></div>
        <div className="grid-2">
          <div className="prose">
            <p>
              Pepper was made for one exam: the TDS end term on <strong>Sunday 10 January 2027</strong>. Once that’s over its purpose is served, and the TDS course
              content changes next term anyway. So on <strong>{SHUTDOWN_LABEL}</strong>:
            </p>
            <ul>
              <li>the <strong>community board and every public tip</strong> are deleted,</li>
              <li>the <strong>whole site shuts down</strong>, and</li>
              <li><strong>all data is permanently deleted</strong> from Pepper’s database: every account (email and display name), every note, all progress and every issue report.</li>
            </ul>
            <p>Nothing is archived, exported or handed to anyone.</p>
          </div>
          <div className="card">
            <div className="eyebrow">Want to keep your notes?</div>
            <p>Download them before the shutdown from <Link href="/notes">My notes</Link> or your <Link href="/profile">profile</Link>. They come as one Markdown file you can open anywhere.</p>
            <p className="faint" style={{ fontSize: ".85rem" }}>
              You don’t have to wait: you can delete your account and everything in it yourself, any time, from your profile. Progress you made without signing in
              lives only in your browser; clearing the site’s data in your browser removes it.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="privacy">
        <div className="section-title"><h2>Privacy</h2></div>
        <div className="grid-2">
          <div className="prose">
            <p>
              You can read everything without an account. If you don’t sign in, your quiz and practice progress is kept <strong>only in your browser</strong> and
              never sent to Pepper. If you later sign in, it is copied into your account and removed from the browser.
            </p>
            <p>Sign-in is limited to <span className="mono">@ds.study.iitm.ac.in</span> Google accounts. For signed-in students Pepper stores only:</p>
            <ul>
              <li>your DS email address,</li>
              <li>a display name (from Google; editable — a nickname is fine),</li>
              <li>your notes and your progress.</li>
            </ul>
            <p>
              <strong>Issue reports</strong> hold only what you type and attach, plus the page address if you leave that switched on. They are anonymous unless
              you choose to include your DS email. Images are shrunk in your browser before upload, which also strips hidden photo data such as location.
            </p>
            <p>
              No profile photos, no analytics, no ads, no tracking cookies. There are two cookies: the sign-in session, and a tiny “seen the welcome note” flag so the intro shows only once. Theme and Broken Keyboard preferences
              are stored in your browser only. Public tips show your display name next to the note — nothing else. Everything is deleted on {SHUTDOWN_LABEL}.
            </p>
            <p>
              You can download everything we hold about you, or permanently delete your account (email, name, notes, tips and progress) any time from your{" "}
              <Link href="/profile">profile</Link>.
            </p>
          </div>
          <div className="card">
            <div className="eyebrow">Credits</div>
            <p>Course material © the TDS course team: linked, never copied or paraphrased. Explanations, diagrams, GA summaries and practice questions on Pepper are original study aids.</p>
            <p className="faint" style={{ fontSize: ".85rem" }}>Made by students, for students. Be kind in the tips. 🌶️</p>
          </div>
        </div>
      </section>
    </div>
  );
}
