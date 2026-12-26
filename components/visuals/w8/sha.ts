"use client";
import { useEffect, useState } from "react";

// Small sync fallback hash so the pictures still work where WebCrypto isn't available.
export function fnv(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0").repeat(8);
}
export async function sha256(s: string) {
  if (!globalThis.crypto?.subtle) return fnv(s);
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
export function useSha(s: string) {
  const [h, setH] = useState(() => fnv(s));
  useEffect(() => {
    let live = true;
    void sha256(s).then((x) => { if (live) setH(x); });
    return () => { live = false; };
  }, [s]);
  return h;
}
