"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Countdown } from "./Countdown";
import { ThemeToggle } from "./ThemeToggle";
import { PepperMark } from "./Logo";

const NAV = [
  { href: "/", label: "Shelf", icon: "▦" },
  { href: "/notes", label: "My notes", icon: "✎" },
  { href: "/community", label: "Community", icon: "☺", members: true },
  { href: "/keyboard", label: "Keyboard", icon: "⌨" },
  { href: "/achievements", label: "Achievements", icon: "★" },
  { href: "/how-to-use", label: "How to use", icon: "☞" },
  { href: "/about", label: "About", icon: "?" },
];

export function TopBar({ signedIn, name }: { signedIn: boolean; name: string | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [displayName, setDisplayName] = useState(name);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = (e: Event) => setDisplayName((e as CustomEvent).detail);
    window.addEventListener("pepper:name", on);
    return () => window.removeEventListener("pepper:name", on);
  }, []);
  const initials = (displayName ?? "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const active = (href: string) => (href === "/" ? path === "/" || path.startsWith("/w/") : path.startsWith(href));

  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Link href="/" className="brand" aria-label="Pepper home">
          <span className="brand-mark"><PepperMark /></span>
          <span className="brand-text">PEPPER</span>
        </Link>
        <nav className={`nav ${open ? "open" : ""}`} aria-label="Main">
          {NAV.filter((n) => signedIn || !n.members).map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>
              <span aria-hidden>{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <span className="spacer" />
        <Countdown />
        <ThemeToggle />
        {signedIn ? (
          <Link href="/profile" className="userchip" title="Your profile">
            <span className="av" aria-hidden>{initials}</span>
            <span className="nm">{displayName}</span>
          </Link>
        ) : (
          <Link href="/signin" className="btn sm yellow">Sign in</Link>
        )}
        <button className="iconbtn menu-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
    </header>
  );
}
