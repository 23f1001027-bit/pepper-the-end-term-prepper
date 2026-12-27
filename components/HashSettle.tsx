"use client";
import { useEffect } from "react";

/** Opening a link to one section: parts above it finish loading later and push it down, so aim again until the page is steady. */
export function HashSettle() {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    let on = true, last = NaN, still = 0;
    const stop = () => { on = false; };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((e) => addEventListener(e, stop, { passive: true, once: true }));
    const t = setInterval(() => {
      const el = document.getElementById(id);
      if (!el) return;
      if (!on || still >= 3) return;
      el.scrollIntoView({ behavior: "instant", block: "start" });
      still = last === scrollY ? still + 1 : 0;
      last = scrollY;
    }, 250);
    const end = setTimeout(() => clearInterval(t), 3000);
    return () => { clearInterval(t); clearTimeout(end); events.forEach((e) => removeEventListener(e, stop)); };
  }, []);
  return null;
}
