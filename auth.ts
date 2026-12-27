import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import type { Provider } from "next-auth/providers";
import { allowedDomain, cleanName, isAllowedEmail } from "@/lib/validate";
import { isArchived } from "@/lib/dates";
import { upsertUser } from "@/lib/store";

export const devLoginEnabled =
  process.env.PEPPER_DEV_LOGIN === "1" && process.env.NODE_ENV !== "production" && !process.env.VERCEL;

const providers: Provider[] = [
  Google({
    authorization: {
      params: {
        // Asks Google to only offer accounts from the DS workspace. We still verify below,
        // because this parameter is only a hint and can be removed by the browser.
        hd: allowedDomain(),
        prompt: "select_account",
        scope: "openid email profile",
      },
    },
    // Only keep what we need: email + name. No profile picture, no Google ID stored.
    profile(p) {
      return { id: String(p.email), email: String(p.email).toLowerCase(), name: String(p.name ?? p.given_name ?? "") };
    },
  }),
];

if (devLoginEnabled) {
  providers.push(
    Credentials({
      id: "dev",
      name: "Dev sign-in (local only)",
      credentials: { email: { label: "DS email" }, name: { label: "Name" } },
      authorize(creds) {
        const email = String(creds?.email ?? "").toLowerCase().trim();
        if (!isAllowedEmail(email)) return null;
        return { id: email, email, name: cleanName(creds?.name) ?? email.split("@")[0] };
      },
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/signin", error: "/signin" },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (isArchived()) return "/signin";
      const email = (user.email ?? "").toLowerCase();
      if (!isAllowedEmail(email)) return "/signin?error=domain";
      if (account?.provider === "google") {
        // Google proves the inbox is real (email_verified) and that the account is a managed
        // Workspace account (hd). The DS domain can sit under a parent Workspace domain,
        // so hd may be e.g. "study.iitm.ac.in" — accept the domain itself or any parent of it.
        const p = profile as { email_verified?: boolean | string; hd?: string } | undefined;
        const verified = p?.email_verified === true || p?.email_verified === "true";
        const hd = (p?.hd ?? "").toLowerCase();
        const domain = allowedDomain();
        const hdOk = !!hd && (hd === domain || domain.endsWith("." + hd));
        if (!verified || !hdOk) {
          console.warn("[auth] rejected google sign-in", { verified, hd: hd || "(none)" });
          return "/signin?error=domain";
        }
      }
      try {
        await upsertUser(email);
      } catch (e) {
        console.error("[auth] could not save user — check DATABASE_URL", e);
        return "/signin?error=db";
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.email = user.email;
      }
      // People pick their own display name, so Google's isn't kept, not even in the sign-in cookie.
      delete token.name;
      delete token.picture;
      return token;
    },
    session({ session, token }) {
      session.user = { ...session.user, email: String(token.email ?? ""), name: "", image: null };
      return session;
    },
  },
});
