import Link from "next/link";
import { BKToggle } from "@/components/practice/BrokenKeyboard";
import { ET_LABEL } from "@/lib/dates";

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
          Every graded assignment and project, week by week — explained, broken down, and turned into exam-style practice.
        </p>
        <p>
          The idea is simple: in the exam hall there is no ChatGPT. So here there isn’t either. Read, think, poke the interactive diagrams, write notes in your own
          words, and test yourself under exam-like conditions.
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
          <strong>GA write-ups are paraphrased.</strong> The real GA questions were personalised per student (different numbers, files, URLs). Pepper describes
          the task and the thinking behind it — not your exact answers.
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
              Broken keyboard mode rehearses that. Turn it on and written & numeric answers in practice papers can only be entered with an on-screen
              QWERTY keyboard and number pad. Your physical keyboard, paste and autocorrect are blocked in those boxes. Practise short, keyword-dense
              answers — and if a key is broken on exam day, tell the invigilator immediately.
            </p>
          </div>
          <div className="card hard"><BKToggle /></div>
        </div>
      </section>

      <section className="section" id="privacy">
        <div className="section-title"><h2>Privacy</h2></div>
        <div className="grid-2">
          <div className="prose">
            <p>Sign-in is limited to <span className="mono">@ds.study.iitm.ac.in</span> Google accounts. Pepper stores only:</p>
            <ul>
              <li>your DS email address,</li>
              <li>a display name (from Google; editable — a nickname is fine),</li>
              <li>your notes and your progress.</li>
            </ul>
            <p>
              No profile photos, no analytics, no ads, no tracking cookies. The only cookie is the sign-in session. Theme and Broken Keyboard preferences
              are stored in your browser only. Public tips show your display name next to the note — nothing else.
            </p>
            <p>
              You can download everything we hold about you, or permanently delete your account (email, name, notes, tips and progress) any time from your{" "}
              <Link href="/profile">profile</Link>.
            </p>
          </div>
          <div className="card">
            <div className="eyebrow">Credits</div>
            <p>Course material © the TDS course team, linked not copied. Explanations, diagrams and practice questions on Pepper are original study aids.</p>
            <p className="faint" style={{ fontSize: ".85rem" }}>Made by students, for students. Be kind in the tips. 🌶️</p>
          </div>
        </div>
      </section>
    </div>
  );
}
