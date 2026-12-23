import { after, NextResponse } from "next/server";
import { steady } from "@/lib/db";
import { guarded } from "@/lib/api";
import { notifyReport } from "@/lib/notify";
import { currentEmail } from "@/lib/session";
import {
  FEEDBACK_KINDS, REPORT_IMAGES_MAX, REPORT_IMAGE_MAX_BYTES, REPORT_KINDS, REPORT_TEXT_MAX,
  createReport, reportBudget, sniffImage, type ReportKind,
} from "@/lib/reports";

export const dynamic = "force-dynamic";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export const POST = guarded(async (req: Request) => {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 4_400_000) return bad("That's too big — try fewer or smaller screenshots.", 413);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return bad("Couldn't read the report.");
  }
  if (String(form.get("website") ?? "")) return NextResponse.json({ ok: true }); // bots fill hidden fields

  const message = String(form.get("message") ?? "").replace(/\u0000/g, "").trim();
  if (message.length < 5) return bad("Please write a few words first.");
  if (message.length > REPORT_TEXT_MAX) return bad(`Please keep it under ${REPORT_TEXT_MAX} characters.`);
  const kindRaw = String(form.get("kind") ?? "other");
  const kind: ReportKind = (REPORT_KINDS as readonly string[]).includes(kindRaw) ? (kindRaw as ReportKind) : "other";
  const pageRaw = String(form.get("page") ?? "");
  const page = pageRaw.startsWith("/") && !pageRaw.startsWith("//") ? pageRaw.slice(0, 200) : "";

  let contact: string | null = null;
  if (form.get("contact") === "1") contact = await currentEmail();

  const files = form.getAll("images").filter((f): f is File => typeof f === "object" && f !== null && "arrayBuffer" in f);
  if (files.length > REPORT_IMAGES_MAX) return bad(`At most ${REPORT_IMAGES_MAX} images.`);
  const images: { mime: string; data: Uint8Array }[] = [];
  for (const f of files) {
    if (f.size > REPORT_IMAGE_MAX_BYTES) return bad("One of the images is too large.");
    const data = new Uint8Array(await f.arrayBuffer());
    const mime = sniffImage(data);
    if (!mime) return bad("Only PNG, JPEG, WebP or GIF images, please.");
    images.push({ mime, data });
  }

  const budget = await steady(reportBudget);
  if (budget.recent >= 30) return bad("Lots of reports right now — please try again in a few minutes.", 429);
  if (images.length && budget.bytes > 250_000_000) return bad("Image storage is full — please send the report without images.", 507);

  const id = await createReport({ page, kind, message, contact, images });
  after(() => notifyReport({ id, kind, page, images: images.length, feedback: FEEDBACK_KINDS.includes(kind), origin: new URL(req.url).origin }));
  return NextResponse.json({ ok: true, id });
});
