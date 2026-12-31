"use client";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { CLOSE_MS, rollIn } from "./Motion";
import { archived } from "@/lib/dates";
import { usePepper } from "./PepperProvider";

export function LandingButtons() {
  const { signedIn, guest, user } = usePepper();
  const router = useRouter();
  // Fetch the shelf while the curtain closes, and swap pages only once it's hidden behind it.
  const go = (e: { preventDefault: () => void }) => {
    if (!rollIn()) return;
    e.preventDefault();
    router.prefetch("/shelf");
    setTimeout(() => router.push("/shelf"), CLOSE_MS);
  };
  return (
    <div className="land-cta">
      <div className="land-btns">
        {/* onNavigate skips new-tab clicks, so the curtain only closes when this page is about to change. */}
        <Link href="/shelf" className="land-btn main" onNavigate={go}>Go to shelf <span aria-hidden>→</span></Link>
        {!signedIn && <Link href="/signin?next=/shelf" className="land-btn needs-signin">Sign in</Link>}
        <Link href="/prompt-kitchen" className="land-btn kitchen"><span aria-hidden>♨&#xFE0E;</span> Prompt Kitchen</Link>
        <Link href="/keyboard" className="land-btn keys"><span aria-hidden>⌨&#xFE0E;</span> Broken keyboard mode</Link>
      </div>
      <p className="land-hint">
        {archived && signedIn ? <>It’s all open. Have a click around.</> : signedIn ? <>Welcome back{user?.name ? `, ${user.name}` : ""}. Everything is where you left it.</> : guest ? <>Sign in to save your notes, answers and progress. Without it, nothing is saved.</> : <>&nbsp;</>}
      </p>
    </div>
  );
}
