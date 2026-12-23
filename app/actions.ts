"use server";
import { signOut } from "@/auth";

/** Ends the session. The caller then loads a fresh page, so nothing in memory still thinks someone is signed in. */
export async function signOutAction() {
  await signOut({ redirect: false });
}
