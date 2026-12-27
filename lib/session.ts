import "server-only";
import { auth } from "@/auth";
import { isArchived } from "./dates";
import { isAllowedEmail } from "./validate";

/** Returns the signed-in student's email, or null. */
export async function currentEmail(): Promise<string | null> {
  if (isArchived()) return null; // old sign-in cookies stop working too
  const s = await auth();
  const email = s?.user?.email?.toLowerCase();
  return isAllowedEmail(email) ? email : null;
}
