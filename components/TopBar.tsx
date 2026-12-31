"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Countdown } from "./Countdown";
import { archived } from "@/lib/dates";
import { ThemeToggle } from "./ThemeToggle";
import { PepperMark } from "./Logo";
import { usePepper } from "./PepperProvider";
import { OPEN_REPORT } from "./ReportIssue";
import { startTour, TOUR_MENU } from "./Tour";

/** Links open a page; the report one opens its pop-up right where you are. */
type Item = { href: string; label: string; icon: string; members?: boolean; tour?: string };
const MAIN: Item[] = [
  { href: "/shelf", label: "Shelf", icon: "▦" },
  { href: "/reflections", label: "Reflections", icon: "❏", tour: "reflections" },
  { href: "/end-term", label: "End-term practice", icon: "✦", tour: "endterm" },
  { href: "/written", label: "Written answers", icon: "¶", tour: "written" },
  { href: "/notes", label: "My notes", icon: "✎", tour: "notes" },
  { href: "/community", label: "Community", icon: "☺", members: true, tour: "community" },
  { href: "/keyboard", label: "Broken keyboard", icon: "⌨", tour: "keyboard" },
  { href: "/achievements", label: "Achievements", icon: "★", tour: "achievements" },
];
const MORE: Item[] = [
  { href: "/how-to-use", label: "How to use", icon: "☞" },
  { href: "/about", label: "About", icon: "?" },
  { href: "/feedback", label: "Ideas and feedback", icon: "✉" },
];

export function TopBar() {
  const { status, signedIn, user, leave } = usePepper();
  const [bye, setBye] = useState(false);
  const signOut = async () => { setBye(true); try { await leave(); } finally { setBye(false); } };
  const path = usePathname();
  const [open, setOpen] = useState(false); // the whole menu, on small screens
  const [more, setMore] = useState(false); // the "More" dropdown, on wide ones
  const moreRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setOpen(false); setMore(false); }, [path]);
  useEffect(() => {
    const on = (e: Event) => { const v = (e as CustomEvent).detail; setOpen(!!v); setMore(v === "more"); };
    const away = (e: Event) => { if (e.isTrusted && !moreRef.current?.contains(e.target as Node) && !document.querySelector(".tour")) setMore(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setMore(false); setOpen(false); } };
    window.addEventListener(TOUR_MENU, on);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener(TOUR_MENU, on);
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  if (path === "/") return null; // the landing page has its own, quieter header

  const hello = user?.name ? `hey ${user.name} 👋` : "hey there 👋";
  const initials = (user?.name ?? "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const active = (href: string) => path === href || path.startsWith(href + "/") || (href === "/shelf" && path.startsWith("/w/"));
  const link = (n: Item) => (
    <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} data-tour={n.tour}>
      <span className="nav-icon" aria-hidden>{n.icon}</span>
      {n.label}
    </Link>
  );

  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Link href="/" className="brand" aria-label="Pepper, front page">
          <span className="brand-mark"><PepperMark /></span>
          <span className="brand-text word">Pepper</span>
        </Link>
        <nav className={`nav ${open ? "open" : ""}`} aria-label="Main">
          {signedIn && <div className="nav-hello">Welcome back, {hello}</div>}
          {MAIN.filter((n) => signedIn || !n.members).map(link)}
          <div className={`nav-more ${more ? "open" : ""}`} ref={moreRef}>
            <button type="button" className="nav-more-btn" aria-expanded={more} aria-controls="nav-more" onClick={() => setMore((m) => !m)} data-current={MORE.some((n) => active(n.href)) || undefined}>
              More <span aria-hidden>▾</span>
            </button>
            <div className="nav-more-list" id="nav-more" data-tour="more">
              {MORE.map(link)}
              <button type="button" onClick={() => { setMore(false); setOpen(false); window.dispatchEvent(new Event(OPEN_REPORT)); }}>
                <span className="nav-icon" aria-hidden>⚑</span>Report an issue
              </button>
              <button type="button" onClick={() => { setMore(false); setOpen(false); startTour(); }}>
                <span className="nav-icon" aria-hidden>↻</span>Replay the tour
              </button>
            </div>
          </div>
        </nav>
        <span className="spacer" />
        <Countdown />
        <ThemeToggle />
        {signedIn ? (
          <>
            <Link href="/profile" className="userchip" title="Your profile" data-tour="me">
              <span className="av" aria-hidden>{initials}</span>
              <span className="nm"><small>Welcome back</small><b>{hello}</b></span>
            </Link>
            {!archived && <button type="button" className="signout" onClick={signOut} disabled={bye} title="Sign out" aria-label="Sign out">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9.5" /></svg>
              <span>{bye ? "Saving…" : "Sign out"}</span>
            </button>}
          </>
        ) : (
          <Link href={`/signin?next=${encodeURIComponent(path === "/signin" ? "/shelf" : path)}`} className="btn sm yellow signin-link" data-tour="me" style={status === "loading" ? { visibility: "hidden" } : undefined}>Sign in</Link>
        )}
        <button className="iconbtn menu-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
    </header>
  );
}
