import Link from "@/components/Link";
import { ReplayTour } from "@/components/Tour";
import { WelcomeLetter } from "@/components/WelcomeLetter";

export const metadata = { title: "How you should use this site" };

export default function HowToUse() {
  return (
    <div className="wrap narrow-wide about">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>a note from ana</span>
        <h1 className="display page-title">How you should use this site</h1>
      </div>
      <div className="sheet lined about-sheet">
        <WelcomeLetter />
      </div>
      <div className="row" style={{ justifyContent: "center", margin: "24px 0" }}>
        <Link href="/shelf" className="btn yellow">▶ To the shelf</Link>
        <ReplayTour className="btn ghost" />
        <Link href="/about" className="btn ghost">Read the fine print</Link>
      </div>
    </div>
  );
}
