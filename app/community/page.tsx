import { requireStudent } from "@/lib/gate";
import { CommunityFeed } from "@/components/pages/CommunityFeed";
import { ShutdownNote } from "@/components/Shutdown";

export const metadata = { title: "Community tips" };

export default async function Community() {
  await requireStudent("/community");
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>the corkboard</span>
        <h1 className="display page-title">Community tips</h1>
        <div className="callout yellow" style={{ maxWidth: 760 }}>
          <strong>Heads up:</strong> these are fellow classmates’ notes — subjective, unofficial and unverified. Use them as hints, not as truth.
          Do your own research, thinking and homework before you rely on anything here in the end-term.
        </div>
        <p className="muted" style={{ maxWidth: 640, margin: "18px 0 14px" }}>Found a tip useful? Give it a thumbs up so others spot it. Only the totals show, never who voted. This page is only for signed-in DS students.</p>
        <ShutdownNote what="community" />
      </div>
      <CommunityFeed />
    </div>
  );
}
