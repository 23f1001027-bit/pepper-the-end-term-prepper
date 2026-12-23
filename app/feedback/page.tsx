import { ReportForm, ReportLink } from "@/components/ReportIssue";

export const metadata = { title: "Suggest a feature or give feedback" };

export default function Feedback() {
  return (
    <div className="wrap narrow-wide">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>the suggestion box</span>
        <h1 className="display page-title">Ideas and feedback</h1>
        <p className="muted" style={{ maxWidth: 620, margin: 0 }}>
          Is there something you wish Pepper could do, or something that could work better? Tell me here. You don’t need to be signed in.
        </p>
      </div>
      <div className="feedback-grid">
        <div className="card hard feedback-form"><ReportForm mode="feedback" /></div>
        <aside className="feedback-side">
          <div className="sticky yellow">
            <strong>Handy to mention</strong>
            <ul>
              <li>what you were trying to do</li>
              <li>what would have made it easier</li>
              <li>a screenshot or sketch, if it helps</li>
            </ul>
          </div>
          <p className="muted">Something wrong or broken instead? <ReportLink>Report an issue</ReportLink>, and it’ll include the page you’re on.</p>
        </aside>
      </div>
    </div>
  );
}
