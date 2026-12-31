"use client";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { archived } from "@/lib/dates";
import { usePepper } from "./PepperProvider";
import { K } from "@/lib/progress";

export const TOUR_MENU = "pepper:tour-menu";
const START = "pepper:tour";
export const startTour = () => window.dispatchEvent(new Event(START));

/** target = the [data-tour] element to light up. menu = which part of the top menu has to be open for it to be visible. */
type Step = { target?: string; menu?: "main" | "practice" | "more"; title: string; body: React.ReactNode };
const steps = (signedIn: boolean): Step[] => [
  { target: "shelf", title: "This is the shelf", body: <>Every week is a case. Tap one to pull it out, or use ← → on a keyboard, then press <b>Play</b>. Go on, it works right now.</> },
  { target: "reflections", menu: "main", title: "Reflections", body: <>Every GA, project and ROE question lives here. Open one and write down what it taught you.</> },
  { target: "endterm", menu: "practice", title: "End-term practice", body: <>Four scenario papers, each with MCQs, MSQs and written questions. Sit all of it or one part, in practice mode or against the clock.</> },
  { target: "written", menu: "practice", title: "Prompt Kitchen", body: <>Practise the subjective questions: writing prompts and short answers. There are seven small lessons, then three mini papers. You get feedback as you go, and can <b>send a question and your answer to your own AI</b>, or copy them, for more. Marks here are only a rough guide, not how your exam will be marked.</> },
  { target: "keyboard", menu: "practice", title: "Broken keyboard", body: <>Exam-centre keyboards can be dodgy. Practise typing with only the on-screen one.</> },
  { target: "notes", menu: "main", title: "Your notes", body: <>{archived ? "Notes from every page end up here, ready to print as a PDF." : <>Notes from every page end up here, ready to print as a PDF. They’re kept on your device as you type, then <b>saved to your account about every 30 minutes</b> (up to an hour when it’s busy). Ana set it up this way because Pepper runs on a free plan with limited compute hours. In a hurry? Press <b>save now</b>.</>}</> },
  ...(signedIn ? [{ target: "community", menu: "more", title: "Community tips", body: <>Tips classmates chose to share. Give the useful ones a thumbs up. Only signed-in students can see this page.</> } as Step] : []),
  { target: "achievements", menu: "more", title: "Achievements", body: <>Everything you can unlock, and how close you are.</> },
  { target: "more", menu: "more", title: "The extras", body: <>Send me an idea, report a problem, or replay this tour whenever you like.</> },
  signedIn
    ? { target: "me", title: "That’s you", body: <>{archived ? "The profile of a made-up student. While Pepper was running, everyone had their own." : "Download your notes or delete your account here. Everything you do is saved from now on."}</> }
    : { target: "me", title: "Sign in to keep things", body: <>You can read everything as a guest, but nothing you do is saved until you sign in.</> },
];

type Box = { x: number; y: number; w: number; h: number };
const PAD = 8;

/** A short spotlight tour. Runs once after someone's first sign-in, and whenever they ask for it again. */
export function Tour() {
  const { signedIn, loaded, user, progress, setProgress } = usePepper();
  const path = usePathname();
  const router = useRouter();
  const [i, setI] = useState<number | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const offered = useRef(false);
  const list = steps(signedIn);
  const step = i === null ? null : list[i];

  const begin = useCallback(() => { router.push("/shelf"); setI(0); }, [router]);
  useEffect(() => {
    window.addEventListener(START, begin);
    return () => window.removeEventListener(START, begin);
  }, [begin]);

  // First sign-in: starts on the shelf, and never pulls anyone away from another page.
  useEffect(() => {
    if (!signedIn || !loaded || offered.current || path !== "/shelf" || !user?.name) return; // the name comes first
    offered.current = true;
    if (!progress[K.tour]) begin();
  }, [signedIn, loaded, user?.name, path, progress, begin]);

  const end = useCallback(() => {
    setI(null);
    window.dispatchEvent(new CustomEvent(TOUR_MENU, { detail: null }));
    if (!progress[K.tour]) setProgress(K.tour, { done: true });
    // The tour covers the Prompt Kitchen, so new students don't need the message about it.
    if (!progress[K.kitchenNews]) setProgress(K.kitchenNews, { done: true });
  }, [progress, setProgress]);

  // Wandering off to another page ends it.
  const onShelf = useRef(false);
  useEffect(() => {
    if (i === null) { onShelf.current = false; return; }
    if (path === "/shelf") onShelf.current = true;
    else if (onShelf.current) end();
  }, [path, i, end]);

  const menu = step?.menu ?? null;
  useEffect(() => { if (i !== null) window.dispatchEvent(new CustomEvent(TOUR_MENU, { detail: menu })); }, [i, menu]);

  // Follow the target: it can move while menus open, fonts load or the page scrolls.
  const target = step?.target;
  useEffect(() => {
    if (!target) return;
    let raf = 0, last = "", scrolled = false;
    const follow = () => {
      const el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
      const r = el?.getBoundingClientRect();
      if (el && r && r.width > 0) {
        if (!scrolled) {
          scrolled = true;
          if (!el.closest(".topbar")) window.scrollTo({ top: Math.max(0, r.top + scrollY - 120), behavior: "instant" });
        }
        const b = { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
        const key = JSON.stringify(b);
        if (key !== last) { last = key; setBox(b); }
      } else if (last !== "none") { last = "none"; setBox(null); }
      raf = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(raf);
  }, [target]);

  // Put the card under the spotlight, above it, or at the bottom of the screen: whichever fits.
  useLayoutEffect(() => {
    const c = card.current;
    if (!c || i === null) return;
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, w = c.offsetWidth, h = c.offsetHeight;
    if (!box) return setPos({ left: (vw - w) / 2, top: Math.max(12, (vh - h) / 2) });
    const left = Math.min(Math.max(12, box.x + box.w / 2 - w / 2), vw - w - 12);
    const below = box.y + box.h + 12, above = box.y - h - 12;
    setPos({ left, top: below + h < vh - 12 ? below : above > 12 ? above : vh - h - 16 });
  }, [box, i]);

  useEffect(() => { if (i !== null) card.current?.querySelector<HTMLElement>("[data-next]")?.focus({ preventScroll: true }); }, [i]);
  useEffect(() => {
    if (i === null) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && end();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [i, end]);

  if (!step || i === null) return null;
  const lastStep = i === list.length - 1;
  return (
    <div className="tour">
      {box ? <div className="tour-hole" style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }} /> : <div className="tour-dim" />}
      <div ref={card} className="tour-card" role="dialog" aria-labelledby="tour-t" aria-describedby="tour-b" style={pos ? { left: pos.left, top: pos.top } : { visibility: "hidden" }}>
        <div className="tour-top">
          <span className="mono">{i + 1} of {list.length}</span>
          <button type="button" className="linkbtn" onClick={end}>Skip tour</button>
        </div>
        <h2 id="tour-t">{step.title}</h2>
        <p id="tour-b">{step.body}</p>
        <div className="row tour-nav">
          {i > 0 && <button type="button" className="btn ghost sm" onClick={() => setI(i - 1)}>Back</button>}
          <button type="button" className="btn yellow sm" data-next onClick={() => (lastStep ? end() : setI(i + 1))}>{lastStep ? "Start studying" : "Next"}</button>
        </div>
      </div>
    </div>
  );
}

export function ReplayTour({ className = "btn ghost sm" }: { className?: string }) {
  return <button type="button" className={className} onClick={startTour}>↻ Replay the tour</button>;
}
