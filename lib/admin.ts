import "server-only";
import { notFound } from "next/navigation";
import { currentEmail } from "./session";
import { adminEmails } from "./reports";

/** Everyone else gets a plain "not found", so the admin pages don't give themselves away. */
export async function requireAdmin() {
  const me = await currentEmail();
  if (!me || !adminEmails().includes(me)) notFound();
  return me;
}
