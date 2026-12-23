import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { steady } from "@/lib/db";
import { readStats } from "@/lib/stats";

export const metadata = { title: "Who's using Pepper", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Stats() {
  await requireAdmin();
  const s = await steady(readStats);
  const most = Math.max(1, ...s.days.map((d) => d.n));
  const card = (label: string, n: number, note: string) => (
    <div className="card" style={{ padding: 18 }}>
      <div className="eyebrow">{label}</div>
      <p style={{ fontSize: "2rem", fontWeight: 700, margin: "4px 0" }}>{n.toLocaleString("en-IN")}</p>
      <p className="muted" style={{ margin: 0, fontSize: ".9rem" }}>{note}</p>
    </div>
  );
  const grid = { display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))" };
  const pct = (n: number) => (s.people ? `${Math.round((n / s.people) * 100)}% of everyone signed up` : "nobody yet");
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>only visible to admins</span>
        <h1 className="display page-title">Who’s using Pepper</h1>
        <AdminNav on="stats" />
        <p className="muted" style={{ maxWidth: 640, margin: 0 }}>Totals only, including you. Notes and answers can take half an hour to count.</p>
      </div>
      <div style={grid}>
        {card("Signed up", s.people, `${s.today} today, ${s.week} in the last 7 days`)}
        {card("Active, last 24 hours", s.active1, pct(s.active1))}
        {card("Active, last 7 days", s.active7, pct(s.active7))}
        {card("Did something", s.ever, "saved at least one note or answer")}
      </div>
      <section className="section">
        <div className="section-title"><h2>New sign-ups</h2></div>
        <div className="card stat-days">
          <table>
            <thead className="sr-only"><tr><th>Day</th><th>Sign-ups</th></tr></thead>
            <tbody>
              {s.days.map((d) => (
                <tr key={d.day}>
                  <th scope="row">{new Date(`${d.day}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" })}</th>
                  <td><i aria-hidden style={{ width: `${(d.n / most) * 100}%` }} /><b>{d.n}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="section">
        <div className="section-title"><h2>What they’re using</h2></div>
        <div style={grid}>
          {card("Note-takers", s.noters, `${s.notes.toLocaleString("en-IN")} notes between them`)}
          {card("Answering questions", s.answerers, "quizzes, papers or things marked done")}
          {card("Sharing tips", s.sharers, `${s.tips.toLocaleString("en-IN")} tips on the board now`)}
        </div>
        <p className="muted" style={{ marginTop: 16 }}>“Active” means they saved a note or an answer. For everyone who visits, signed in or not, open the project’s <strong>Analytics</strong> tab in Vercel.</p>
      </section>
    </div>
  );
}
