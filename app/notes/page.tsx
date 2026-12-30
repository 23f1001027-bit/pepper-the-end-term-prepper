import { requireStudent } from "@/lib/gate";
import { MyNotes } from "@/components/pages/MyNotes";

export const metadata = { title: "My notes" };

export default async function NotesPage() {
  await requireStudent("/notes");
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>everything you scribbled, in one place</span>
        <h1 className="display page-title">My notes</h1>
        <p className="muted" style={{ maxWidth: 640 }}>Private by default. Share any note as a tip and it appears under that question for classmates — with your display name.</p>
        <p className="muted needs-signin" style={{ maxWidth: 640 }}>
          <strong>When do notes save?</strong> They’re kept on your device as you type, then saved to your account about every 30 minutes (up to an hour when it’s busy). Ana set it up this way because Pepper runs on a free plan with limited compute hours. To save one right away, press “save now” above the note.
        </p>
        {/* needs-signin: hidden once Pepper is archived */}
        <div className="callout yellow needs-signin" style={{ maxWidth: 760, marginTop: 16 }} role="note">
          <strong>Download your notes by 11 January 2027.</strong> Sign-in closes at the end of that day (IST), and you won’t be able to open them here afterwards. <a href="#pdf">Get your copy</a>
        </div>
      </div>
      <MyNotes />
    </div>
  );
}
