import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DEMO_USER, isArchived } from "./dates";
import { isAllowedEmail } from "./validate";

/** Server-side gate for every content page. */
export async function requireStudent(nextPath: string) {
  if (isArchived()) return { email: DEMO_USER.email };
  const s = await auth();
  const email = s?.user?.email?.toLowerCase();
  if (!isAllowedEmail(email)) redirect(`/signin?next=${encodeURIComponent(nextPath)}`);
  return { email };
}
