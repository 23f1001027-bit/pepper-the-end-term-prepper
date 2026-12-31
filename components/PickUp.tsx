"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { archived } from "@/lib/dates";
import { readJSON, writeJSON } from "@/lib/browser";
import { describePlace, latestActivity, movedPlace, placeKey, type Place } from "@/lib/place";
import { K } from "@/lib/progress";
import { newsDue } from "./KitchenNews";
import { usePepper } from "./PepperProvider";

const VISIT = "pepper-visit"; // whose visit this tab belongs to, once the question has been answered
const DWELL_MS = 3000; // a page someone only passed through isn't where they were
const LOOK_MS = 25_000; // on a page they chose themselves, the card doesn't hang around
const HOUR = 3_600_000;
const EDGE = 0.3; // the reading line: this far down the screen

const visit = () => { try { return sessionStorage.getItem(VISIT); } catch { return null; } };
const setVisit = (who: string) => { try { sessionStorage.setItem(VISIT, who); } catch { /* blocked */ } };

/** Where the reader is on the page right now. */
function spot(path: string): Place {
  const at = Date.now();
  if (!path.endsWith("/learn")) return { path, y: Math.round(scrollY), at };
  const line = innerHeight * EDGE;
  const el = [...document.querySelectorAll<HTMLElement>(".concept[id]")].filter((e) => e.getBoundingClientRect().top <= line).pop();
  if (!el) return { path, y: Math.round(scrollY), at };
  const r = el.getBoundingClientRect();
  return { path, id: el.id, y: Math.min(1, Math.max(0, (line - r.top) / r.height)), at };
}

/** Scrolls to a saved spot, and keeps aiming while the page is still loading, unless the reader takes over. */
function settle(p: Place) {
  let on = true, last = NaN, still = 0;
  const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const stop = () => { on = false; };
  events.forEach((e) => addEventListener(e, stop, { passive: true, once: true }));
  const until = Date.now() + 8000;
  const t = setInterval(() => {
    if (!on || still >= 3 || Date.now() > until) { clearInterval(t); events.forEach((e) => removeEventListener(e, stop)); return; }
    if (location.pathname !== p.path) return;
    let top = p.y;
    if (p.id) {
      const el = document.getElementById(p.id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      // y = 0 means "this section", so show its heading instead of putting it on the reading line.
      top = p.y ? r.top + scrollY + p.y * r.height - innerHeight * EDGE : r.top + scrollY - 118;
    }
    scrollTo({ top, behavior: "instant" });
    still = last === scrollY ? still + 1 : 0;
    last = scrollY;
  }, 200);
}

/** Is Pepper already open in another tab for the same person? Then this one isn't a new visit. */
function alone(who: string): Promise<boolean> {
  if (typeof BroadcastChannel === "undefined") return Promise.resolve(true);
  return new Promise((done) => {
    const ch = new BroadcastChannel("pepper-tabs");
    const end = (v: boolean) => { ch.close(); done(v); };
    const t = setTimeout(() => end(true), 250);
    ch.onmessage = (e) => { if (e.data === `here:${who}`) { clearTimeout(t); end(false); } };
    ch.postMessage(`who:${who}`);
  });
}

function when(at: number) {
  const d = new Date(at), now = new Date();
  const days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 86_400_000);
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return days <= 0 ? `today, ${time}` : days === 1 ? `yesterday, ${time}` : d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/** "Pick up where you left off?" Asked once per visit, and never before the first-time name and tour. */
export function PickUp() {
  const { signedIn, guest, loaded, user, progress, notes } = usePepper();
  const path = usePathname();
  const router = useRouter();
  const [offer, setOffer] = useState<Place | null>(null);
  const [settled, setSettled] = useState<string | null>(null); // who we've finished asking: from here on their place is recorded
  const opened = useRef(0);
  const asking = useRef<string | null>(null);
  const cameFrom = useRef<string | null>(null);
  const off = archived || path === "/signin" || path.startsWith("/admin");
  const ready = !off && (guest || (signedIn && loaded && !!user?.name && !!progress[K.tour] && !newsDue(progress, path)));
  const who = ready ? placeKey(user?.email) : null;

  const finish = (w: string) => { setOffer(null); setVisit(w); setSettled(w); };

  useEffect(() => { opened.current = Date.now(); }, []);

  useEffect(() => {
    if (!who || asking.current === who) return;
    asking.current = who;
    setOffer(null);
    const before = visit();
    // Same visit; or just signed out; or signed in halfway through reading something.
    if (before === who || (before && (guest || describePlace({ path })))) return finish(who);
    let gone = false;
    alone(who).then((yes) => {
      if (gone) return;
      if (!yes) return finish(who);
      const kept = readJSON<Place>(localStorage, who);
      const here = kept && typeof kept.path === "string" && typeof kept.y === "number" ? movedPlace(kept) : null;
      const saved = here && describePlace(here) ? here : null;
      // Answers that waited on this device are dated when they're sent, which can be right now: those don't count.
      const other = signedIn ? latestActivity(progress, notes, opened.current - 10 * 60_000) : null;
      const best = other && (!saved || other.at > saved.at + HOUR) ? other : saved;
      const samePage = best?.path === location.pathname;
      if (!best || (samePage && (best.id ? location.hash === `#${best.id}` : best.y < innerHeight / 2))) return finish(who);
      cameFrom.current = location.pathname;
      setOffer(best);
    });
    return () => { gone = true; if (asking.current === who) asking.current = null; };
  }, [who]); // eslint-disable-line react-hooks/exhaustive-deps

  // They picked something to study themselves: that's an answer too.
  useEffect(() => {
    if (!offer || !who || !describePlace({ path })) return;
    if (path !== cameFrom.current) return finish(who);
    const t = setTimeout(() => finish(who), LOOK_MS);
    const from = scrollY;
    const read = () => { if (Math.abs(scrollY - from) > innerHeight * 1.5) finish(who); };
    window.addEventListener("scroll", read, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", read); };
  }, [offer, who, path]);

  // Tell new tabs that this one is here.
  useEffect(() => {
    if (!settled || typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel("pepper-tabs");
    ch.onmessage = (e) => { if (e.data === `who:${settled}`) ch.postMessage(`here:${settled}`); };
    return () => ch.close();
  }, [settled]);

  // Keep the place up to date while they read.
  useEffect(() => {
    if (!who || settled !== who || !describePlace({ path })) return;
    let t: ReturnType<typeof setTimeout> | undefined, stayed = false;
    // The address changes a moment before or after the page does, so only trust them when they agree.
    const keep = () => { if (stayed && location.pathname === path) writeJSON(localStorage, who, spot(path)); };
    const dwell = setTimeout(() => { stayed = true; keep(); }, DWELL_MS);
    const moved = () => { t ??= setTimeout(() => { t = undefined; keep(); }, 800); };
    const hide = () => { if (document.visibilityState === "hidden") keep(); };
    window.addEventListener("scroll", moved, { passive: true });
    window.addEventListener("pagehide", keep);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(dwell);
      clearTimeout(t);
      window.removeEventListener("scroll", moved);
      window.removeEventListener("pagehide", keep);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [who, settled, path]);

  const text = offer && who && describePlace(offer);
  if (!text) return null;
  const go = () => {
    finish(who);
    if (offer.path !== path) router.push(offer.path);
    settle(offer);
  };
  return (
    <aside className="pickup" role="region" aria-label="Pick up where you left off">
      <span className="tape tl" />
      <p className="pickup-ask">Pick up where you left off?</p>
      <p className="pickup-title">{text.title}</p>
      <p className="pickup-where mono">{text.where} · {when(offer.at)}</p>
      <div className="pickup-btns">
        <button type="button" className="btn yellow sm" onClick={go}>Take me there →</button>
        <button type="button" className="linkbtn" onClick={() => finish(who)}>Not now</button>
      </div>
    </aside>
  );
}
