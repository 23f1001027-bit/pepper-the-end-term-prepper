import { AchievementsBoard } from "@/components/pages/AchievementsBoard";

export const metadata = { title: "Achievements" };

export default async function Achievements() {
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>i can explain everything</span>
        <h1 className="display page-title">Achievements</h1>
      </div>
      <AchievementsBoard />
    </div>
  );
}
