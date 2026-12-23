import { Albert_Sans, Space_Mono } from "next/font/google";
import localFont from "next/font/local";

/** Slabthing: only the letters of the word "Pepper" are in this file, so don't set anything else in it. */
const word = localFont({ src: "./slabthing.woff2", variable: "--font-word", display: "swap" });
/** Everything you read. The notes PDF uses the same family (public/fonts). */
const body = Albert_Sans({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
/** Slabthing again, with every letter, for the big scribbles on the achievements page. Only fetched there. */
const scrawl = localFont({ src: "./scrawl.woff2", variable: "--font-scrawl", display: "swap", preload: false });
/** Headings, labels, buttons and numbers. */
const sub = localFont({ src: "./type-light-sans.woff2", variable: "--font-sub", display: "swap" });
/** Code only: telling 0 from O and lining up columns matters in these questions. */
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono", display: "swap", preload: false });

export const fontClasses = [word, scrawl, body, sub, mono].map((f) => f.variable).join(" ");
