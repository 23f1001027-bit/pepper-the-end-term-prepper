import { currentEmail } from "@/lib/session";
import { adminEmails, reportImage } from "@/lib/reports";

export const dynamic = "force-dynamic";

/** Admin only: serves an image attached to a report. */
export async function GET(req: Request) {
  const me = await currentEmail();
  if (!me || !adminEmails().includes(me)) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  const n = Number(url.searchParams.get("n"));
  if (!/^\d{1,18}$/.test(id) || !Number.isInteger(n) || n < 0 || n > 9) return new Response("Bad request", { status: 400 });
  const img = await reportImage(id, n);
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(img.data), {
    headers: {
      "Content-Type": img.mime,
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
