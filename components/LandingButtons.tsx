"use client";
import Link from "@/components/Link";
import { usePepper } from "./PepperProvider";

export function LandingButtons() {
  const { signedIn, guest, user } = usePepper();
  return (
    <div className="desk-cta">
      <div className="desk-btns">
        <Link href="/shelf" className="desk-btn main">Go to shelf <span aria-hidden>↘</span></Link>
        {!signedIn && <Link href="/signin?next=/shelf" className="desk-btn">Sign in</Link>}
      </div>
      {signedIn && <p className="desk-hint">Welcome back, {user?.name?.split(" ")[0]}. Everything is where you left it.</p>}
      {guest && <p className="desk-hint">Sign in to save your notes, answers and progress. Without it, nothing is saved.</p>}
      {!signedIn && !guest && <p className="desk-hint">&nbsp;</p>}
    </div>
  );
}
