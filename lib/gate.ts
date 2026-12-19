import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAllowedEmail } from "./validate";

/** Server-side gate for every content page. */
export async function requireStudent(nextPath: string) {
  const s = await auth();
  const email = s?.user?.email?.toLowerCase();
  if (!isAllowedEmail(email)) redirect(`/signin?next=${encodeURIComponent(nextPath)}`);
  return { email, name: s!.user!.name ?? "" };
}
