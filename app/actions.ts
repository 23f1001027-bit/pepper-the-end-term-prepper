"use server";
import { signOut } from "@/auth";

export async function signOutAction(to: string = "/") {
  await signOut({ redirectTo: to === "/?deleted=1" ? to : "/" });
}
