import { requireStudent } from "@/lib/gate";
import { MyNotes } from "@/components/pages/MyNotes";
import { ShutdownNote } from "@/components/Shutdown";

export const metadata = { title: "My notes" };

export default async function NotesPage() {
  await requireStudent("/notes");
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>everything you scribbled, in one place</span>
        <h1 className="display page-title">My notes</h1>
        <p className="muted" style={{ maxWidth: 640 }}>Private by default. Share any note as a tip and it appears under that question for classmates — with your display name.</p>
        <ShutdownNote what="notes" />
      </div>
      <MyNotes />
    </div>
  );
}
