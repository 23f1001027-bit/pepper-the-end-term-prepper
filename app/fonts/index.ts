import { Hanken_Grotesk, Space_Mono } from "next/font/google";
import localFont from "next/font/local";

/** Slabthing: only the letters of the word "Pepper" are in this file, so don't set anything else in it. */
const word = localFont({ src: "./slabthing.woff2", variable: "--font-word", display: "swap" });
/** Everything you read. The notes PDF uses the same family (public/fonts). */
const body = Hanken_Grotesk({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
/** Headings, labels, buttons and numbers. */
const sub = localFont({ src: "./type-light-sans.woff2", variable: "--font-sub", display: "swap" });
/** Code only: telling 0 from O and lining up columns matters in these questions. */
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono", display: "swap", preload: false });

export const fontClasses = [word, body, sub, mono].map((f) => f.variable).join(" ");
