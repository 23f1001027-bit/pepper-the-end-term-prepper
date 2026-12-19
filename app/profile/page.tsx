import { requireStudent } from "@/lib/gate";
import { ProfilePanel } from "@/components/pages/ProfilePanel";
import { ShutdownNote } from "@/components/Shutdown";

export const metadata = { title: "Profile" };

export default async function Profile() {
  const me = await requireStudent("/profile");
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>your save slot</span>
        <h1 className="display page-title">Profile</h1>
        <ShutdownNote what="notes" />
      </div>
      <ProfilePanel email={me.email!} />
    </div>
  );
}
