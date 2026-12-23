import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { steady } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "@/components/AdminNav";
import { notifyReady, notifyTest } from "@/lib/notify";
import { deleteReport, KIND_LABEL, listReports, setReportStatus } from "@/lib/reports";

export const metadata = { title: "Reports", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Reports({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const view = sp.view === "done" ? "done" : sp.view === "all" ? "all" : "open";
  const group = sp.group === "feedback" ? "feedback" : "issues";
  const reports = await steady(() => listReports(view, group));

  async function act(formData: FormData) {
    "use server";
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    const op = String(formData.get("op") ?? "");
    if (!/^\d{1,18}$/.test(id)) return;
    if (op === "done" || op === "open") await setReportStatus(id, op);
    else if (op === "delete") await deleteReport(id);
    revalidatePath("/admin/reports");
  }

  async function test() {
    "use server";
    await requireAdmin();
    const problem = await notifyTest(`https://${(await headers()).get("host")}`);
    redirect(`/admin/reports?mail=${encodeURIComponent(problem ?? "sent")}`);
  }

  return (
    <div className="wrap">
      <div className="page-head">
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>only visible to admins</span>
        <h1 className="display page-title">{group === "issues" ? "Issue reports" : "Ideas and feedback"}</h1>
        <AdminNav on="reports" />
        <div className="tabs" role="tablist" style={{ margin: "0 12px 8px 0" }}>
          <a role="tab" aria-selected={group === "issues"} className={group === "issues" ? "on" : ""} href={`/admin/reports?view=${view}`}>Issues</a>
          <a role="tab" aria-selected={group === "feedback"} className={group === "feedback" ? "on" : ""} href={`/admin/reports?group=feedback&view=${view}`}>Ideas and feedback</a>
        </div>
        <div className="tabs" role="tablist">
          {(["open", "done", "all"] as const).map((v) => (
            <a key={v} role="tab" aria-selected={view === v} className={view === v ? "on" : ""} href={`/admin/reports?group=${group}&view=${v}`}>{v}</a>
          ))}
        </div>
      </div>
      <form action={test} className="callout" style={{ margin: "0 0 18px" }}>
        <strong>Email alerts {notifyReady() ? "are on." : "are off."}</strong>{" "}
        {sp.mail === "sent" ? "Test email sent. Check your inbox, and spam too." : sp.mail ? `That didn’t work. ${sp.mail}` : notifyReady() ? "You get an email for every report and piece of feedback." : "Set RESEND_API_KEY and PEPPER_NOTIFY_EMAIL in Vercel, then redeploy."}{" "}
        {notifyReady() && <button className="linkbtn">Send a test email</button>}
      </form>
      {reports.length === 0 && <p className="faint">Nothing here.</p>}
      <div className="admin-reports">
        {reports.map((r) => (
          <article key={r.id} className={`card admin-report ${r.status}`}>
            <header className="row" style={{ justifyContent: "space-between", gap: 8 }}>
              <span className="tag sm">{KIND_LABEL[r.kind] ?? r.kind}</span>
              <span className="mono faint" style={{ fontSize: ".7rem" }}>#{r.id} · {new Date(r.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
            </header>
            <p className="admin-report-msg">{r.message}</p>
            <p className="mono faint" style={{ fontSize: ".72rem", margin: 0 }}>
              Page: {r.page ? <a href={r.page}>{r.page}</a> : "not shared"} · Contact: {r.contact ?? "anonymous"}
            </p>
            {r.images > 0 && (
              <div className="admin-report-imgs">
                {Array.from({ length: r.images }, (_, i) => (
                  <a key={i} href={`/api/report/image?id=${r.id}&n=${i}`} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/report/image?id=${r.id}&n=${i}`} alt={`Attachment ${i + 1} of report ${r.id}`} />
                  </a>
                ))}
              </div>
            )}
            <form action={act} className="row" style={{ gap: 8, marginTop: 10 }}>
              <input type="hidden" name="id" value={r.id} />
              {r.status === "open"
                ? <button className="btn sm green" name="op" value="done">Mark done</button>
                : <button className="btn sm ghost" name="op" value="open">Reopen</button>}
              <button className="btn sm ghost" name="op" value="delete">Delete</button>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
