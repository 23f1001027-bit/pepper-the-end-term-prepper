"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { usePepper } from "./PepperProvider";
import { startTour } from "./Tour";
import { ReportLink } from "./ReportIssue";
import { SHUTDOWN_SHORT } from "@/lib/dates";

export function Footer() {
  const { signedIn } = usePepper();
  if (usePathname() === "/") return null;
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <div className="word" style={{ fontSize: "2rem", lineHeight: 1 }}>Pepper</div>
          <p className="muted" style={{ fontSize: ".9rem", maxWidth: 460 }}>
            An unofficial end-term prep shelf for <em>Tools in Data Science</em> (IIT Madras BS, Sep 2026 term). Concept and design by Ana, a TDS student; code and content by Claude, an AI.
            Not affiliated with, reviewed or endorsed by IIT Madras or the TDS course team.
          </p>
          <p className="faint mono" style={{ fontSize: ".72rem" }}>Explainers and questions are written by Claude, an AI. Notes are classmates' opinions. Verify everything.</p>
          <p className="mono footer-shutdown">⏻ Pepper shuts down and deletes all data on {SHUTDOWN_SHORT}. <Link href="/about#shutdown">Details</Link></p>
        </div>
        <div>
          <div className="eyebrow">Pepper</div>
          <ul style={{ listStyle: "none", padding: 0, margin: "8px 0", lineHeight: 2 }}>
            <li><Link href="/shelf">The shelf</Link></li>
            <li><Link href="/reflections">Reflections</Link></li>
            <li><Link href="/end-term">End-term practice</Link></li>
            <li><Link href="/notes">My notes</Link></li>
            {signedIn && <li><Link href="/community">Community tips</Link></li>}
            <li><Link href="/how-to-use">How you should use this site</Link></li>
            <li><Link href="/about">About & disclaimers</Link></li>
            <li><button type="button" className="linklike" onClick={startTour}>Replay the tour</button></li>
            <li><Link href="/feedback">Suggest a feature or give feedback</Link></li>
            <li><ReportLink /></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow">Official</div>
          <ul style={{ listStyle: "none", padding: 0, margin: "8px 0", lineHeight: 2 }}>
            <li><a href="https://tds.s-anand.net/2026-09/" target="_blank" rel="noopener noreferrer">TDS course site ↗</a></li>
            <li><a href="https://talks.s-anand.net/" target="_blank" rel="noopener noreferrer">Anand Sir’s talks ↗</a></li>
            <li><a href="https://discourse.onlinedegree.iitm.ac.in/c/courses/tds-kb/34" target="_blank" rel="noopener noreferrer">TDS Discourse ↗</a></li>
            <li><Link href="/about#privacy">Privacy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
