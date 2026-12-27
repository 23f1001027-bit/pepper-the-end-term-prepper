import { revalidatePath } from "next/cache";
import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { COMPUTE_SIZE, computeHours, BUSY_UNTIL, saverEvery, SENT_LIMIT, USUAL } from "@/lib/budget";
import { computeLimit, correctUsage, readUsage, steady } from "@/lib/db";

export const metadata = { title: "Database", robots: { index: false } };
export const dynamic = "force-dynamic";

const day = (ms: number) => new Date(ms).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" });

export default async function Database() {
  await requireAdmin();
  const u = await steady(readUsage);
  const now = Date.now();
  const limit = computeLimit();
  const used = computeHours(u.awakeSeconds);
  const every = saverEvery(u, limit, now);
  const counted = (now - u.since.getTime()) / 3_600_000;
  const perDay = counted > 6 ? (computeHours(u.awakeSeconds - u.baseSeconds) / counted) * 24 : null;
  const daysLeft = Math.max(0, BUSY_UNTIL - now) / 86_400_000;
  const atEnd = perDay === null ? null : used + perDay * daysLeft;
  const runsOut = perDay && atEnd! > limit ? now + ((limit - used) / perDay) * 86_400_000 : null;

  async function correct(f: FormData) {
    "use server";
    await requireAdmin();
    const cu = Number(f.get("cu")), gb = String(f.get("gb") ?? "").trim();
    if (!(cu >= 0 && cu < 10_000) || (gb && !(Number(gb) >= 0 && Number(gb) < 1000))) return;
    await correctUsage((cu / COMPUTE_SIZE) * 3600, gb ? Math.round(Number(gb) * 1e9) : null);
    revalidatePath("/admin/database");
  }

  const bar = (label: string, have: number, of: number, unit: string) => (
    <div className="card" style={{ padding: 18 }}>
      <div className="eyebrow">{label}</div>
      <p style={{ fontSize: "1.5rem", fontWeight: 700, margin: "4px 0 10px" }}>{have.toFixed(2)} <span className="muted" style={{ fontSize: "1rem", fontWeight: 400 }}>of {of} {unit}</span></p>
      <div className="hud-bar" style={{ ["--p" as string]: `${Math.min(100, (have / of) * 100)}%`, ["--c" as string]: have / of > 0.8 ? "var(--red)" : "var(--green)" }} />
    </div>
  );
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>only visible to admins</span>
        <h1 className="display page-title">Database</h1>
        <AdminNav on="database" />
      </div>
      <div className="grid-3" style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))" }}>
        {bar("Compute (estimate)", used, limit, "CU-hours")}
        {bar("Data sent (estimate)", u.sent / 1e9, SENT_LIMIT / 1e9, "GB")}
        {bar("Stored right now", u.stored / 1e9, 1, "GB")}
      </div>
      <div className="callout" style={{ marginTop: 20 }}>
        <strong>{every ? every > USUAL ? `Saver mode is on: saves go out together every ${every} minutes.` : `Saves go out together every ${every} minutes, as planned.` : "Saves are instant."}</strong>{" "}
        {perDay === null ? "Come back in a few hours for a forecast."
          : runsOut ? `At ${perDay.toFixed(1)} CU-hours a day it would run out around ${day(runsOut)}. Saver mode steps in before that.`
          : !daysLeft ? `It’s using ${perDay.toFixed(1)} CU-hours a day. When Neon starts a new month, type in its new numbers below.`
          : `At ${perDay.toFixed(1)} CU-hours a day it will be at about ${Math.round(atEnd!)} of ${limit} on 11 January.`}
      </div>
      <form action={correct} className="card" style={{ marginTop: 20, padding: 18, maxWidth: 560 }}>
        <div className="eyebrow">Does Neon say something else?</div>
        <p style={{ margin: "6px 0 12px" }}>Type in the numbers from Neon’s usage page and Pepper will plan with those instead.</p>
        <div className="row" style={{ gap: 12, alignItems: "end" }}>
          <label>Compute, CU-hours<input className="input" name="cu" type="number" step="0.01" min="0" required defaultValue={used.toFixed(2)} /></label>
          <label>Network transfer, GB<input className="input" name="gb" type="number" step="0.01" min="0" placeholder="optional" /></label>
          <button className="btn sm yellow">Update</button>
        </div>
      </form>
    </div>
  );
}
