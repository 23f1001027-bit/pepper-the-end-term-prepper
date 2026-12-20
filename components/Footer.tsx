import Link from "next/link";
import { auth } from "@/auth";
import { ReportLink } from "./ReportIssue";
import { SHUTDOWN_SHORT } from "@/lib/dates";

export async function Footer() {
  const signedIn = !!(await auth())?.user;
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <div className="pixel" style={{ fontSize: "1.1rem" }}>PEPPER</div>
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
            <li><Link href="/">The shelf</Link></li>
            <li><Link href="/notes">My notes</Link></li>
            {signedIn && <li><Link href="/community">Community tips</Link></li>}
            <li><Link href="/how-to-use">How you should use this site</Link></li>
            <li><Link href="/about">About & disclaimers</Link></li>
            <li><ReportLink /></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow">Official</div>
          <ul style={{ listStyle: "none", padding: 0, margin: "8px 0", lineHeight: 2 }}>
            <li><a href="https://tds.s-anand.net/2026-09/" target="_blank" rel="noopener noreferrer">TDS course site ↗</a></li>
            <li><a href="https://discourse.onlinedegree.iitm.ac.in/c/courses/tds-kb/34" target="_blank" rel="noopener noreferrer">TDS Discourse ↗</a></li>
            <li><Link href="/about#privacy">Privacy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
