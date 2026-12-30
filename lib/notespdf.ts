import type { TDocumentDefinitions, Content } from "./pdfmake";
import { GLYPHS } from "./pdfglyphs";
import { hueOf, noteText, toDoc, type Hue, type RNode } from "./richnote";

/**
 * Lays notes out as an A4 document for printing. This file only describes the document, so the same code makes a
 * student's own PDF in their browser and the lorem ipsum sample shown on the My notes page.
 */
export type PdfNote = { week: string; label: string; body: string; shared: boolean };

type PdfWeek = { title: string; notes: (PdfNote & { id: string })[] };
type Family = keyof typeof GLYPHS;
export const PDF_FONTS: Record<Family | "Word", { normal: string; bold?: string; italics?: string; bolditalics?: string }> = {
  Text: { normal: "albert-regular.ttf", bold: "albert-bold.ttf", italics: "albert-italic.ttf", bolditalics: "albert-bolditalic.ttf" },
  Heading: { normal: "heading.otf" }, Word: { normal: "word.ttf" }, Code: { normal: "code.ttf" }, Symbols: { normal: "symbols.ttf" }, Emoji: { normal: "emoji.ttf" },
  Devanagari: { normal: "devanagari.ttf" }, Tamil: { normal: "tamil.ttf" }, Telugu: { normal: "telugu.ttf" }, Malayalam: { normal: "malayalam.ttf" }, Kannada: { normal: "kannada.ttf" },
  Bengali: { normal: "bengali.ttf" }, Gujarati: { normal: "gujarati.ttf" }, Gurmukhi: { normal: "gurmukhi.ttf" }, Oriya: { normal: "oriya.ttf" },
};

const cache = new Map<Family, [number, number][]>();
const covers = (f: Family, cp: number) => {
  let r = cache.get(f);
  if (!r) cache.set(f, (r = GLYPHS[f].split(" ").map((s) => { const [a, b] = s.split("-").map((x) => parseInt(x, 16)); return [a, b ?? a]; })));
  let lo = 0, hi = r.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (cp < r[m][0]) hi = m - 1; else if (cp > r[m][1]) lo = m + 1; else return true;
  }
  return false;
};
const FALLBACKS = (Object.keys(GLYPHS) as Family[]).filter((f) => f !== "Heading" && f !== "Code");
const JOINERS = new Set([0x200c, 0x200d]);

/** Splits text so that every character is drawn in a font that has it. */
export function pieces(text: string, first: Family): { text: string; font: Family }[] {
  const out: { text: string; font: Family }[] = [];
  const base = first === "Code" ? ["Code" as const] : [first];
  for (const ch of text.normalize("NFC")) {
    const cp = ch.codePointAt(0)!;
    if (cp === 0xfe0f || cp === 0xfe0e || cp === 0xfeff || cp === 0x200b || (cp < 32 && ch !== "\n")) continue; // invisible hints
    const last = out[out.length - 1];
    if (last && JOINERS.has(cp)) { last.text += ch; continue; }
    const font = ch === "\n" ? first : [...base, ...FALLBACKS].find((f) => covers(f, cp));
    const use = font ?? first, c = font ? ch : "?";
    if (last && (last.font === use || (c === " " && covers(last.font, 32)))) last.text += c;
    else out.push({ text: c, font: use });
  }
  return out;
}

const INK = "#1d1a16", SOFT = "#6a6254", LINE = "#d9d1bf", RED = "#c4161f", YELLOW = "#ffe27a", PALE = "#f5f1e6";
const HL: Record<Hue, string> = { butter: "#fbeeb4", peach: "#fddcc0", pink: "#fbd3e4", lilac: "#e2dbfb", sky: "#cfe4fb", mint: "#cdeed9" };
const SMALL = 1100; // a heading and a first paragraph shorter than this always stay together on a page

const run = (text: string, font: Family, style: object = {}) =>
  pieces(text, font).map((p) => (p.font === "Text" ? { text: p.text, ...style } : { text: p.text, ...style, font: p.font, bold: false, italics: false }));

function inline(nodes: RNode[] = []) {
  const out: object[] = [];
  for (const n of nodes) {
    if (n.type === "hardBreak") out.push({ text: "\n" });
    if (n.type !== "text") continue;
    const m = new Set((n.marks ?? []).map((x) => x.type));
    const deco = [m.has("underline") && "underline", m.has("strike") && "lineThrough"].filter(Boolean);
    const style = {
      ...(m.has("bold") && { bold: true }), ...(m.has("italic") && { italics: true }), ...(deco.length && { decoration: deco }),
      ...(m.has("highlight") && { background: HL[hueOf(n.marks?.find((x) => x.type === "highlight")?.attrs?.color)] }), ...(m.has("code") && { background: "#ece6d8", fontSize: 9 }),
    };
    out.push(...run(n.text, m.has("code") ? "Code" : "Text", style));
  }
  return out.length ? out : [{ text: " " }];
}

const GAP = { tight: 1, normal: 5, loose: 11 } as const;

function blocks(nodes: RNode[]): Content[] {
  return nodes.flatMap<Content>((n) => {
    switch (n.type) {
      case "paragraph":
        return [{ text: inline(n.content), margin: [0, 0, 0, GAP[n.attrs?.spacing ?? "normal"]] }];
      case "heading":
        return [{ text: inline(n.content), bold: true, fontSize: n.attrs.level === 2 ? 12.5 : 11, margin: [0, 5, 0, 3] }];
      case "bulletList":
        return [{ ul: n.content.map(item), markerColor: RED, margin: [0, 0, 0, 5] }];
      case "orderedList":
        return [{ ol: n.content.map(item), start: n.attrs?.start ?? 1, markerColor: RED, margin: [0, 0, 0, 5] }];
      case "taskList":
        return [{
          stack: n.content.map((li) => ({
            columns: [{ width: 16, text: li.type === "taskItem" && li.attrs.checked ? "☑" : "☐", font: "Symbols", color: RED }, { width: "*", ...item(li) }],
          })),
          margin: [0, 0, 0, 5],
        }];
      case "blockquote":
        return [{
          table: { widths: ["*"], body: [[{ stack: blocks(n.content), color: "#4a443a" }]] },
          layout: { hLineWidth: () => 0, vLineWidth: (i: number) => (i === 0 ? 2.5 : 0), vLineColor: () => "#e0a100", paddingLeft: () => 10, paddingRight: () => 0, paddingTop: () => 2, paddingBottom: () => 0 },
          margin: [0, 2, 0, 6],
        }];
      case "codeBlock": {
        const code = (n.content ?? []).map((c) => (c.type === "text" ? c.text : "")).join("").replace(/\t/g, "    ");
        return [{
          table: { widths: ["*"], body: [[{ text: run(code || " ", "Code"), fontSize: 8.6, lineHeight: 1.25, preserveLeadingSpaces: true, fillColor: PALE }]] },
          layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => LINE, vLineColor: () => LINE, paddingLeft: () => 9, paddingRight: () => 9, paddingTop: () => 7, paddingBottom: () => 6 },
          margin: [0, 2, 0, 7],
        }];
      }
      case "horizontalRule":
        return [{ canvas: [{ type: "line", x1: 0, y1: 0, x2: 499, y2: 0, lineWidth: 0.6, lineColor: LINE }], margin: [0, 5, 0, 8] }];
      default:
        return [];
    }
  });
}
const item = (li: RNode) => ({ stack: "content" in li && li.content ? blocks(li.content).map((b, i, a) => ({ ...(b as object), ...(i === a.length - 1 && { margin: [0, 0, 0, 2] }) })) : [] });

/** Every font the document will need, so the browser only fetches those. */
export function fontsIn(doc: unknown): (Family | "Word")[] {
  const found = new Set<Family | "Word">(["Text"]);
  JSON.stringify(doc, (k, v) => { if (k === "font" && typeof v === "string") found.add(v as Family); return v; });
  return [...found];
}

export function notesPdf({ notes, name, date, sample = false }: { notes: PdfNote[]; name?: string; date: string; sample?: boolean }): TDocumentDefinitions {
  const weeks: PdfWeek[] = [...new Set(notes.map((n) => n.week))].map((title, w) => ({ title, notes: notes.filter((n) => n.week === title).map((n, i) => ({ ...n, id: `n${w}-${i}` })) }));
  const withContents = notes.length > 4;
  const count = `${notes.length} note${notes.length === 1 ? "" : "s"}`;
  const content: Content[] = [
    {
      columns: [
        { width: "*", stack: [{ text: "Pepper", font: "Word", color: RED, fontSize: 40, lineHeight: 0.95 }, { text: run("My TDS notes", "Heading"), fontSize: 22, margin: [0, 8, 0, 0] }] },
        { width: "auto", stack: [name ? { text: run(name, "Text", { bold: true }), fontSize: 11 } : "", { text: `${count} · ${date}` }, ...(sample ? [{ text: "Sample, with placeholder text", color: RED, bold: true }] : [])], alignment: "right", color: SOFT, margin: [0, 16, 0, 0] },
      ],
    },
    { canvas: [{ type: "line", x1: 0, y1: 0, x2: 499, y2: 0, lineWidth: 1.6, lineColor: INK }], margin: [0, 10, 0, 14] },
  ];
  if (withContents) {
    // Two columns, filled so both end up about the same length.
    const cols: PdfWeek[][] = [[], []];
    let used = 0;
    for (const w of weeks) { cols[used * 2 >= notes.length + weeks.length ? 1 : 0].push(w); used += w.notes.length + 1; }
    content.push(
      { text: run("Contents", "Heading"), fontSize: 14, margin: [0, 0, 0, 4] },
      { columnGap: 26, fontSize: 9, lineHeight: 1.15, columns: cols.map((c) => ({ width: "*", stack: c.map((w) => ({
        table: { widths: ["*", "auto"], dontBreakRows: true, body: [
          [{ text: run(w.title, "Heading"), fontSize: 10.5 }, { pageReference: w.notes[0].id, alignment: "right", color: SOFT }],
          ...w.notes.map((n) => [{ text: run(n.label, "Text"), color: "#4a443a", margin: [8, 0, 0, 0] }, { pageReference: n.id, alignment: "right", color: SOFT }]),
        ] },
        layout: { hLineWidth: (i: number) => (i === 1 ? 0.8 : 0), vLineWidth: () => 0, hLineColor: () => "#e0a100", paddingLeft: () => 0, paddingRight: () => 0, paddingTop: (i: number) => (i === 1 ? 4 : 1.5), paddingBottom: () => 1.5 },
        margin: [0, 6, 0, 8],
      })) })) } as Content,
    );
  }

  weeks.forEach(({ title: week, notes: mine }, w) => {
    mine.forEach((n, i) => {
      const body = blocks(toDoc(n.body).content);
      const label = {
        text: [...run(n.label, "Heading"), ...(n.shared ? [{ text: "   shared as a tip", fontSize: 8, color: SOFT }] : [])], fontSize: 12, margin: [0, 0, 0, 4], id: n.id,
      };
      const head: Content[] = [label as Content];
      if (i === 0)
        head.unshift({
          table: { widths: ["*", "auto"], body: [[
            { text: run(week, "Heading"), fontSize: 15, fillColor: YELLOW, margin: [0, 2, 0, 0] },
            { text: mine.length === 1 ? "1 note" : `${mine.length} notes`, fillColor: YELLOW, color: SOFT, alignment: "right", margin: [0, 4, 0, 0] },
          ]] },
          layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 6, paddingBottom: () => 6 },
          margin: [0, 6, 0, 12],
        } as Content);
      // Keep a heading with the start of its note; keep short notes in one piece.
      const len = noteText(n.body).length;
      const lead = len < SMALL ? body.length : noteText(JSON.stringify({ type: "doc", content: toDoc(n.body).content.slice(0, 1) })).length < SMALL ? 1 : 0;
      const opening = withContents && !w && !i; // already at the top of a fresh page
      content.push({ stack: [...head, ...body.slice(0, lead)], ...(opening ? { pageBreak: "before" } : { unbreakable: true }) } as Content, ...body.slice(lead));
      content.push(i < mine.length - 1
        ? { canvas: [{ type: "line", x1: 0, y1: 0, x2: 499, y2: 0, lineWidth: 0.6, lineColor: LINE, dash: { length: 3 } }], margin: [0, 6, 0, 11] }
        : { text: " ", fontSize: 6 });
    });
  });

  return {
    pageSize: "A4", pageMargins: [48, 50, 48, 50],
    info: { title: "My TDS notes", creator: "Pepper" },
    defaultStyle: { font: "Text", fontSize: 10.3, lineHeight: 1.32, color: INK },
    content,
    footer: (page, pages) => ({
      margin: [48, 14, 48, 0], fontSize: 8.5, color: SOFT,
      columns: [{ text: sample ? "Sample notes" : name ? run(name, "Text") : "My TDS notes" }, { text: `${page} / ${pages}`, alignment: "right" }],
    }),
  };
}
