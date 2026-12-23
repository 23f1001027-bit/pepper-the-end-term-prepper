import "server-only";
import { KIND_LABEL } from "./reports";

/**
 * Emails whoever runs Pepper when a report or feedback arrives, through Resend (https://resend.com, free plan).
 * The email only says that something came in and links to it: what people wrote stays in Pepper's own database, so
 * it really is gone after the shutdown.
 */
const settings = () => ({ key: process.env.RESEND_API_KEY?.trim(), to: process.env.PEPPER_NOTIFY_EMAIL?.trim() });
export const notifyReady = () => { const s = settings(); return !!s.key && !!s.to; };

/** Resolves to what went wrong, or null if it was sent. Never throws: a report must be saved whatever happens here. */
async function send(subject: string, text: string): Promise<string | null> {
  const { key, to } = settings();
  if (!key || !to) return "RESEND_API_KEY and PEPPER_NOTIFY_EMAIL aren't both set.";
  let problem = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1000 * attempt));
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: "Pepper <onboarding@resend.dev>", to: [to], subject, text }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return null;
      problem = `Resend said ${res.status}: ${((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? "no details"}`;
      if (res.status < 500 && res.status !== 429) break; // trying again won't help
    } catch (e) {
      problem = `Couldn't reach Resend (${(e as Error).name}).`;
    }
  }
  console.error("[pepper] notification email not sent:", problem.replaceAll(to, "[address]"));
  return problem;
}

export function notifyReport(r: { id: string; kind: string; page: string; images: number; feedback: boolean; origin: string }) {
  const what = KIND_LABEL[r.kind] ?? r.kind;
  return send(
    `🌶️ Pepper: ${r.feedback ? "new feedback" : "new issue"} · ${what}`,
    [
      `${r.feedback ? "Someone sent feedback" : "Someone reported an issue"} (#${r.id}).`,
      "",
      `Type: ${what}`,
      `Page: ${r.page.replace(/\s+/g, " ") || "not shared"}`,
      ...(r.images ? [`Screenshots: ${r.images}`] : []),
      "",
      `Read it: ${r.origin}/admin/reports${r.feedback ? "?group=feedback" : ""}`,
    ].join("\n"),
  );
}
export const notifyTest = (origin: string) => send("🌶️ Pepper: test email", `It works! You'll get an email like this whenever someone reports an issue or sends feedback.\n\n${origin}/admin/reports`);
