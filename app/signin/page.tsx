import { redirect } from "next/navigation";
import { auth, signIn, devLoginEnabled } from "@/auth";
import Link from "@/components/Link";
import { isArchived } from "@/lib/dates";
import { allowedDomain } from "@/lib/validate";

export const metadata = { title: "Sign in" };

function safeNext(n: unknown) {
  return typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/shelf";
}

export default async function SignIn({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const closed = isArchived();
  const session = closed ? null : await auth();
  if (session?.user) redirect(next);
  const domain = allowedDomain();
  const err = sp.error;

  async function google() {
    "use server";
    await signIn("google", { redirectTo: next });
  }
  async function dev(formData: FormData) {
    "use server";
    await signIn("dev", { email: formData.get("email"), name: formData.get("name"), redirectTo: next });
  }

  return (
    <div className="narrow signin">
      <div className="sheet lined signin-card rise">
        <span className="tape tl" /><span className="tape tr blue" />
        <span className="hand muted" style={{ fontSize: "1.4rem" }}>insert coin to continue</span>
        <h1 className="pixel signin-title">PLAYER 1<br />SIGN IN</h1>
        <p className="muted">
          Everything is open to read without an account, but <strong>nothing you do is saved unless you sign in</strong>. Sign in with your <strong>@{domain}</strong> Google
          account (IIT Madras BS students only) to save your <strong>notes, answers, scores and progress</strong>, pick up where you left off on any device, and read classmates’ tips.
        </p>

        {err && (
          <div className="callout red" style={{ margin: "14px 0" }}>
            <div className="callout-title">Couldn't sign you in</div>
            <p>{err === "domain"
              ? `Only verified @${domain} accounts can sign in. Switch to your DS student account and try again.`
              : err === "db"
                ? "Signed in with Google, but Pepper couldn't reach its database. (Admin: check DATABASE_URL in Vercel.)"
                : `Something went wrong (${String(err).slice(0, 40)}). Please try again.`}</p>
          </div>
        )}

        {closed && (
          <div className="callout yellow" style={{ margin: "14px 0" }}>
            <strong>Sign-in is closed.</strong> This site is now archived, but you can <Link href="/shelf">look around everything</Link> as a made-up student.
          </div>
        )}
        <form action={google}>
          <button className="btn yellow signin-btn" type="submit" disabled={closed}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.1C12.5 13.3 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.2-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
            Continue with Google (DS account)
          </button>
        </form>

        {devLoginEnabled && !closed && (
          <form action={dev} className="dev-login">
            <div className="eyebrow">Local dev only — hidden in production</div>
            <input name="email" placeholder={`23f1000000@${domain}`} required className="input" />
            <input name="name" placeholder="Display name" className="input" />
            <button className="btn ghost sm" type="submit">Dev sign-in</button>
          </form>
        )}

        <div className="signin-fine">
          <div className="eyebrow">What I store, and nothing else</div>
          <ul>
            <li>Your DS email (to know it's you) and the display name you pick.</li>
            <li>Your notes and your progress (quiz answers, practice attempts, what you've marked done).</li>
            <li>Your thumbs up and down on classmates' tips. Others only see the totals.</li>
            <li>No profile photo, no Google ID, no tracking cookies. Visits are only counted anonymously. Delete everything anytime from your profile.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
