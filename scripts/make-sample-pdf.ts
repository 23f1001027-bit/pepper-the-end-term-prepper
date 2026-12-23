/** Makes public/pdf/sample-notes.pdf: the notes PDF, filled with lorem ipsum. Run: npx tsx scripts/make-sample-pdf.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import pdfmake from "pdfmake";
import { OUTLINE } from "../content/outline.gen";
import { fontsIn, notesPdf, PDF_FONTS, type PdfNote } from "../lib/notespdf";
import { notesInOrder } from "../lib/notelist";
import type { NoteMap } from "../lib/progress";

const L = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Curabitur pretium tincidunt lacus, nulla gravida orci a odio, nullam varius turpis et commodo pharetra.",
  "Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae.",
];
let at = 0;
const next = () => L[at++ % L.length];
const bit = (n: number) => next().split(" ").slice(0, n).join(" ").replace(/[.,]$/, "");
type N = Record<string, unknown>;
const t = (text: string, ...marks: string[]): N => ({ type: "text", text, ...(marks.length && { marks: marks.map((type) => ({ type })) }) });
const p = (...content: N[]): N => ({ type: "paragraph", content });
const li = (...c: N[]): N => ({ type: "listItem", content: [p(...c)] });
const shapes: (() => N[])[] = [
  () => [p(t(bit(4), "bold"), t(". " + next())), { type: "bulletList", content: [li(t(bit(8))), li(t(bit(3), "highlight"), t(" " + bit(6).toLowerCase())), li(t(bit(9)))] }],
  () => [p(t(next())), { type: "codeBlock", content: [t("$ lorem --ipsum dolor.txt | sit -amet\n# consectetur adipiscing\n42")] }, p(t(bit(6), "italic"))],
  () => [{ type: "heading", attrs: { level: 3 }, content: [t(bit(4))] }, p(t(next())), { type: "orderedList", content: [li(t(bit(7))), li(t(bit(9))), li(t(bit(6)))] }],
  () => [{ type: "taskList", content: [[1, 9], [1, 7], [0, 8]].map(([c, n]) => ({ type: "taskItem", attrs: { checked: !!c }, content: [p(t(bit(n)))] })) }],
  () => [{ type: "blockquote", content: [p(t(next(), "italic"))] }, p(t(next() + " "), t(bit(4).toLowerCase(), "underline"), t(".")), p(t(next()))],
  () => [p(t(next() + " " + next())), p(t("lorem == ipsum", "code"), t(" → " + bit(7).toLowerCase() + "."))],
];
const notes: NoteMap = {};
let k = 0;
const add = (scope: string) => { notes[scope] = { body: JSON.stringify({ type: "doc", content: shapes[k % shapes.length]() }), isPublic: k % 7 === 2, updatedAt: "" }; k++; };
for (const slug of ["ga0", "ga1", "ga2", "ga3", "ga4", "ga5"]) {
  const o = OUTLINE[slug];
  add(slug);
  o.concepts.slice(0, 5).forEach((c) => add(`${slug}/learn/${c.id}`));
  o.pq.slice(0, 1).forEach((q) => add(`${slug}/pq/${q.id}`));
  o.ga.slice(0, 2).forEach((q) => add(`${slug}/ga/${q.id}`));
}
const list: PdfNote[] = notesInOrder(notes).map((n) => ({ week: n.d.week, label: n.d.label, body: n.body, shared: n.isPublic }));
if (process.argv[2] === "scripts") list.unshift({ week: "Check", label: "नमस्ते ₹ → ✓ 🌶️", shared: true, body: "हिन्दी में नोट्स, क्षत्रिय\nதமிழ் குறிப்புகள்\nతెలుగు గమనికలు\nമലയാളം കുറിപ്പുകൾ\nಕನ್ನಡ ಟಿಪ್ಪಣಿ\nবাংলা নোট\n≤ ≥ ≠ → ★ ✓ ✗ α β Σ √ ∞ 🌶️🔥👍🏽 中文 café" });

async function main() {
  const doc = notesPdf({ notes: list, date: "10 Jan 2027", sample: true });
  const dir = path.resolve("public/fonts");
  const fonts = Object.fromEntries(fontsIn(doc).map((f) => { const d = PDF_FONTS[f], n = path.join(dir, d.normal); return [f, { normal: n, bold: d.bold ? path.join(dir, d.bold) : n, italics: d.italics ? path.join(dir, d.italics) : n, bolditalics: d.bolditalics ? path.join(dir, d.bolditalics) : n }]; }));
  pdfmake.setFonts(fonts);
  pdfmake.setLocalAccessPolicy((p: string) => p.startsWith(dir));
  pdfmake.setUrlAccessPolicy(() => false);
  const out = process.argv[3] ?? "public/pdf/sample-notes.pdf";
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, await pdfmake.createPdf(doc).getBuffer());
  console.log(out, list.length, "notes");
}
main();
