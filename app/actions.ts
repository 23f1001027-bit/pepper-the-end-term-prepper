"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";

export async function signOutAction(to: string = "/") {
  await signOut({ redirectTo: to === "/?deleted=1" ? to : "/" });
}

/** First-visit welcome: remember (in this browser only) that the note was seen, then show the shelf. */
export async function enterPepper() {
  (await cookies()).set("pepper_hello", "1", { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 120 });
  redirect("/");
}
