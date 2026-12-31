import Link from "@/components/Link";
import { AIDisclaimer } from "@/components/endterm/Disclaimer";
import { SaveNudge } from "@/components/SaveNudge";
import { Lessons } from "@/components/written/Lessons";

export const metadata = { title: "Lessons · Prompt Kitchen" };

export default function LessonsPage() {
  return (
    <div className="wrap et-intro">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/prompt-kitchen">Prompt Kitchen</Link><span className="sep">/</span><span>Lessons</span></nav>
      <h1 className="serif">How to write answers that score</h1>
      <p className="muted et-lead">Seven short lessons, one for each skill. Each has something to try, and a few tips for the exam.</p>
      <SaveNudge what="progress" />
      <AIDisclaimer short />
      <Lessons />
      <div className="et-go"><Link href="/prompt-kitchen#minis" className="btn yellow">Try a mini paper →</Link><Link href="/keyboard" className="btn ghost">Practise typing on a broken keyboard</Link></div>
    </div>
  );
}
