import { KeyboardFreestyle } from "@/components/pages/KeyboardFreestyle";

export const metadata = { title: "Keyboard practice" };

export default function KeyboardPage() {
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>just for fun · no marks, no notes</span>
        <h1 className="display page-title">Broken keyboard practice</h1>
        <p className="muted" style={{ maxWidth: 700 }}>
          A random line shows up. Type it out using <strong>only the on-screen keyboard</strong>, the way you would if your exam-centre keyboard
          gave up on you. Your real keyboard does nothing here. Do a few rounds and watch your speed and accuracy move.
        </p>
      </div>
      <KeyboardFreestyle />
    </div>
  );
}
