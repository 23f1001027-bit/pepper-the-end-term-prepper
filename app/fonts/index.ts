import { Space_Mono } from "next/font/google";
import localFont from "next/font/local";

/** Sketch Book: only the letters of the word "Pepper" are in this file, so don't set anything else in it. */
const word = localFont({ src: "./sketch-book.woff2", variable: "--font-word", display: "swap" });
/** Everything you read. Drawn a touch small, so it's scaled up to sit level with the rest. */
const body = localFont({ src: "./moonbeams-sans.woff2", variable: "--font-body", display: "swap", declarations: [{ prop: "size-adjust", value: "105%" }] });
/** Headings, labels, buttons and numbers. */
const sub = localFont({ src: "./type-light-sans.woff2", variable: "--font-sub", display: "swap" });
/** Code only: telling 0 from O and lining up columns matters in these questions. */
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono", display: "swap", preload: false });

export const fontClasses = [word, body, sub, mono].map((f) => f.variable).join(" ");
