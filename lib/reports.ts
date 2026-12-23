import "server-only";
import { db } from "./db";

export const REPORT_KINDS = ["wrong-answer", "unclear", "broken", "other", "idea", "feedback", "praise"] as const;
/** Kinds that come from the feedback page rather than "report an issue". */
export const FEEDBACK_KINDS: string[] = ["idea", "feedback", "praise"];
export type ReportKind = (typeof REPORT_KINDS)[number];
export const KIND_LABEL: Record<string, string> = {
  "wrong-answer": "Wrong answer or fact",
  unclear: "Unclear or typo",
  broken: "Something's broken",
  other: "Other",
  idea: "Feature idea",
  feedback: "Feedback",
  praise: "Something they like",
};
export const REPORT_TEXT_MAX = 2000;
export const REPORT_IMAGE_MAX_BYTES = 1_400_000;
export const REPORT_IMAGES_MAX = 3;

export type ReportRow = {
  id: string;
  createdAt: string;
  page: string;
  kind: string;
  message: string;
  contact: string | null;
  status: string;
  images: number;
};

/** Identifies JPEG / PNG / WebP / GIF by their first bytes, ignoring whatever the browser claimed. */
export function sniffImage(buf: Uint8Array): string | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf.length > 12 && String.fromCharCode(...buf.slice(0, 4)) === "RIFF" && String.fromCharCode(...buf.slice(8, 12)) === "WEBP") return "image/webp";
  if (buf.length > 6 && String.fromCharCode(...buf.slice(0, 4)) === "GIF8") return "image/gif";
  return null;
}

/** Simple global brakes so the database can't be flooded (no per-person data is kept to rate-limit by). */
export async function reportBudget() {
  const sql = await db();
  const [r] = await sql<{ recent: number; bytes: string | null }[]>`
    select
      (select count(*)::int from reports where created_at > now() - interval '10 minutes') as recent,
      (select sum(octet_length(data))::text from report_images) as bytes`;
  return { recent: r.recent, bytes: Number(r.bytes ?? 0) };
}

export async function createReport(r: { page: string; kind: ReportKind; message: string; contact: string | null; images: { mime: string; data: Uint8Array }[] }) {
  const sql = await db();
  return sql.begin(async (tx) => {
    const [row] = await tx<{ id: string }[]>`
      insert into reports (page, kind, message, contact) values (${r.page}, ${r.kind}, ${r.message}, ${r.contact}) returning id::text`;
    for (const [i, img] of r.images.entries()) {
      await tx`insert into report_images (report_id, idx, mime, data) values (${row.id}::bigint, ${i}, ${img.mime}, ${Buffer.from(img.data)})`;
    }
    return row.id;
  });
}

export async function listReports(status: "open" | "done" | "all" = "open", group: "issues" | "feedback" = "issues"): Promise<ReportRow[]> {
  const sql = await db();
  const rows = await sql<{ id: string; created_at: Date; page: string; kind: string; message: string; contact: string | null; status: string; images: number }[]>`
    select r.id::text, r.created_at, r.page, r.kind, r.message, r.contact, r.status,
      (select count(*)::int from report_images i where i.report_id = r.id) as images
    from reports r
    where (${status === "all"} or r.status = ${status}) and (r.kind = any(${FEEDBACK_KINDS})) = ${group === "feedback"}
    order by r.created_at desc limit 300`;
  return rows.map((r) => ({ id: r.id, createdAt: r.created_at.toISOString(), page: r.page, kind: r.kind, message: r.message, contact: r.contact, status: r.status, images: r.images }));
}

export async function reportImage(id: string, idx: number) {
  const sql = await db();
  const rows = await sql<{ mime: string; data: Buffer }[]>`select mime, data from report_images where report_id = ${id}::bigint and idx = ${idx}`;
  return rows[0] ?? null;
}

export async function setReportStatus(id: string, status: "open" | "done") {
  const sql = await db();
  await sql`update reports set status = ${status} where id = ${id}::bigint`;
}

export async function deleteReport(id: string) {
  const sql = await db();
  await sql`delete from reports where id = ${id}::bigint`;
}

export function adminEmails(): string[] {
  return (process.env.PEPPER_ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}
