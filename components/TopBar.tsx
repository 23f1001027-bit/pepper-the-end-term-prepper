"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Countdown } from "./Countdown";
import { archived } from "@/lib/dates";
import { ThemeToggle } from "./ThemeToggle";
import { PepperMark } from "./Logo";
import { usePepper } from "./PepperProvider";
import { OPEN_REPORT } from "./ReportIssue";
import { startTour, TOUR_MENU } from "./Tour";

type Item = { href: string; label: string; icon: string; members?: boolean; tour?: string };
type Group = { id: "practice" | "more"; label: string; items: Item[] };
/** Five things on the bar. Everything else lives in one of its two groups, so the bar never outgrows the screen. */
const MAIN: (Item | Group)[] = [
  { href: "/shelf", label: "Shelf", icon: "▦" },
  { href: "/reflections", label: "Reflections", icon: "❏", tour: "reflections" },
  { id: "practice", label: "Practice", items: [
    { href: "/end-term", label: "End-term papers", icon: "✦", tour: "endterm" },
    { href: "/prompt-kitchen", label: "Prompt Kitchen", icon: "♨\uFE0E", tour: "written" },
    { href: "/keyboard", label: "Broken keyboard", icon: "⌨\uFE0E", tour: "keyboard" },
  ] },
  { href: "/notes", label: "My notes", icon: "✎", tour: "notes" },
  { id: "more", label: "More", items: [
    { href: "/community", label: "Community", icon: "☺", members: true, tour: "community" },
    { href: "/achievements", label: "Achievements", icon: "★", tour: "achievements" },
    { href: "/how-to-use", label: "How to use", icon: "☞" },
    { href: "/about", label: "About", icon: "?" },
    { href: "/feedback", label: "Ideas and feedback", icon: "✉" },
  ] },
];

export function TopBar() {
  const { status, signedIn, user, leave } = usePepper();
  const [bye, setBye] = useState(false);
  const signOut = async () => { setBye(true); try { await leave(); } finally { setBye(false); } };
  const path = usePathname();
  const [open, setOpen] = useState(false); // the whole menu, on small screens
  const [group, setGroup] = useState<Group["id"] | null>(null); // the open dropdown, on wide ones
  const close = () => { setGroup(null); setOpen(false); };
  useEffect(close, [path]);
  useEffect(() => {
    const on = (e: Event) => { const v = (e as CustomEvent).detail; setOpen(!!v); setGroup(v === "more" || v === "practice" ? v : null); };
    const away = (e: Event) => { if (e.isTrusted && !(e.target as Element).closest?.(".nav-more") && !document.querySelector(".tour")) setGroup(null); };
    const esc = (e: KeyboardEvent) => { if (e.key !== "Escape") return;
      const list = document.activeElement?.closest(".nav-more-list");
      close();
      (list?.previousElementSibling as HTMLElement | null)?.focus();
    };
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
          {MAIN.map((n) => !("items" in n) ? link(n) : (
            <div key={n.id} className={`nav-more ${group === n.id ? "open" : ""}`}>
              <button type="button" className="nav-more-btn" aria-expanded={group === n.id} aria-controls={`nav-${n.id}`} onClick={() => setGroup((g) => (g === n.id ? null : n.id))} data-current={n.items.some((x) => active(x.href)) || undefined}>
                {n.label} <span aria-hidden>▾</span>
              </button>
              <div className="nav-more-list" id={`nav-${n.id}`} data-tour={n.id}>
                <span className="nav-group" aria-hidden>{n.label}</span>
                {n.items.filter((x) => signedIn || !x.members).map(link)}
                {n.id === "more" && <>
                  <button type="button" onClick={() => { close(); window.dispatchEvent(new Event(OPEN_REPORT)); }}>
                    <span className="nav-icon" aria-hidden>⚑</span>Report an issue
                  </button>
                  <button type="button" onClick={() => { close(); startTour(); }}>
                    <span className="nav-icon" aria-hidden>↻</span>Replay the tour
                  </button>
                </>}
              </div>
            </div>
          ))}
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
