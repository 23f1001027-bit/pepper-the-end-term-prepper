import Link from "@/components/Link";
import { LandingButtons } from "@/components/LandingButtons";
import { DeletedNotice } from "@/components/DeletedNotice";
import { PepperMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SHUTDOWN_SHORT } from "@/lib/dates";

export const metadata = { title: { absolute: "Pepper, the end-term prepper" } };

/** The front door: a few notes on a desk and two buttons. The top bar and footer stay out of the way here. */
export default function Landing() {
  return (
    <div className="desk">
      <header className="desk-top">
        <span className="desk-brand"><span className="brand-mark"><PepperMark /></span>Pepper</span>
        <ThemeToggle />
      </header>

      <DeletedNotice />

      <div className="desk-notes">
        <div className="desk-note mint" aria-label="What's inside">
          <span className="desk-small">what&apos;s inside</span>
          <ul>
            <li>weekly explainers</li>
            <li>reflections</li>
            <li>end-term practice</li>
          </ul>
        </div>

        <div className="desk-note sun">
          <span className="desk-small">hi, i&apos;m ana —</span>
          <h1 className="desk-title">Pepper, the end&#8209;term prepper.</h1>
          <span className="desk-foot mono">TDS · Sep 2026 term</span>
        </div>

        <figure className="desk-pol" aria-hidden>
          <span className="desk-tape" />
          <svg viewBox="0 0 160 150">
            <rect width="160" height="150" fill="#f7c6d9" />
            <g transform="translate(80 80) rotate(18)">
              <path d="M-22 -36 C-40 -10 -34 34 6 52 C20 58 26 50 18 42 C2 26 30 0 22 -34 C16 -46 -14 -48 -22 -36Z" fill="#e5484d" stroke="#161513" strokeWidth="3.5" strokeLinejoin="round" />
              <path d="M-14 -24 C-22 -4 -18 16 -8 28" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
              <path d="M-20 -36 C-8 -52 12 -50 20 -36 C12 -30 6 -36 0 -30 C-6 -36 -12 -30 -20 -36Z" fill="#1fa463" stroke="#161513" strokeWidth="3.5" strokeLinejoin="round" />
              <path d="M0 -46 C0 -58 8 -62 14 -64" stroke="#161513" strokeWidth="5" fill="none" strokeLinecap="round" />
              <circle cx="-8" cy="-8" r="2.8" fill="#161513" /><circle cx="8" cy="-8" r="2.8" fill="#161513" />
              <path d="M-5 0 Q0 6 5 0" stroke="#161513" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            </g>
          </svg>
          <figcaption className="mono">exam: 10 Jan 2027</figcaption>
        </figure>

        <svg className="desk-doodle d-mug" viewBox="0 0 60 60" aria-hidden>
          <path d="M12 22h28v20a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z M40 27h5a6 6 0 0 1 0 14h-5 M20 8q-4 4 0 8 M30 8q-4 4 0 8" />
        </svg>
        <svg className="desk-doodle d-pencil" viewBox="0 0 60 60" aria-hidden>
          <path d="M10 50l4-14L42 8l10 10-28 28z M14 36l10 10 M37 13l10 10" />
        </svg>
      </div>

      <LandingButtons />

      <p className="desk-fine">
        <Link href="/how-to-use">a note from ana</Link>
        <span aria-hidden> · </span>
        <Link href="/about">fine print</Link>
        <br />
        Unofficial, and not checked by the course team. Closes {SHUTDOWN_SHORT}.
      </p>
    </div>
  );
}
