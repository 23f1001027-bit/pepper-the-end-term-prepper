/**
 * Rich notes are stored as a small, strict ProseMirror JSON document (as a string in notes.body).
 * Older notes are plain text. Everything that reads a note goes through here, so:
 *   - the server can reject anything outside the allow-list (no HTML is ever stored or rendered),
 *   - plain-text notes keep working,
 *   - search, counters and exports can get the plain text.
 */

export const NOTE_WORDS_MAX = 500;
export const NOTE_TEXT_MAX = 6000; // visible characters, for text without spaces
export const NOTE_BODY_MAX = 80_000; // stored JSON

/** Highlighter colours, stored by name so they can look right on light, dark and printed pages. No name = butter. */
export const HIGHLIGHTS = ["butter", "peach", "pink", "lilac", "sky", "mint"] as const;
export type Hue = (typeof HIGHLIGHTS)[number];
export const hueOf = (v: unknown): Hue => HIGHLIGHTS.find((h) => h === v) ?? "butter";

export type Mark = { type: "bold" | "italic" | "underline" | "strike" | "code" | "highlight"; attrs?: { color: Hue } };
export type Spacing = "tight" | "normal" | "loose";
export type RNode =
  | { type: "doc"; content: RNode[] }
  | { type: "paragraph"; attrs?: { spacing?: Spacing }; content?: RNode[] }
  | { type: "heading"; attrs: { level: 2 | 3; spacing?: Spacing }; content?: RNode[] }
  | { type: "text"; text: string; marks?: Mark[] }
  | { type: "bulletList"; content: RNode[] }
  | { type: "orderedList"; attrs?: { start?: number }; content: RNode[] }
  | { type: "listItem"; content: RNode[] }
  | { type: "taskList"; content: RNode[] }
  | { type: "taskItem"; attrs: { checked: boolean }; content: RNode[] }
  | { type: "blockquote"; content: RNode[] }
  | { type: "codeBlock"; content?: RNode[] }
  | { type: "horizontalRule" }
  | { type: "hardBreak" };
export type Doc = { type: "doc"; content: RNode[] };

const MARKS = new Set(["bold", "italic", "underline", "strike", "code", "highlight"]);
const BLOCK_PARENTS: Record<string, Set<string>> = {
  doc: new Set(["paragraph", "heading", "bulletList", "orderedList", "taskList", "blockquote", "codeBlock", "horizontalRule"]),
  blockquote: new Set(["paragraph", "heading", "bulletList", "orderedList", "taskList", "codeBlock", "horizontalRule"]),
  listItem: new Set(["paragraph", "heading", "bulletList", "orderedList", "taskList", "blockquote", "codeBlock", "horizontalRule"]),
  taskItem: new Set(["paragraph", "heading", "bulletList", "orderedList", "taskList", "blockquote", "codeBlock", "horizontalRule"]),
  bulletList: new Set(["listItem"]),
  orderedList: new Set(["listItem"]),
  taskList: new Set(["taskItem"]),
};
const INLINE_PARENTS = new Set(["paragraph", "heading", "codeBlock"]);
const SPACINGS = new Set(["tight", "normal", "loose"]);

function spacingOf(a: unknown): Spacing | undefined {
  const s = a && typeof a === "object" ? (a as Record<string, unknown>).spacing : undefined;
  return typeof s === "string" && SPACINGS.has(s) && s !== "normal" ? (s as Spacing) : undefined;
}

/** Rebuilds a node from untrusted input, keeping only allowed types, attributes and marks. Returns null if invalid. */
function clean(n: unknown, parent: string, budget: { nodes: number }, depth: number): RNode | null {
  if (!n || typeof n !== "object" || depth > 14 || --budget.nodes < 0) return null;
  const node = n as Record<string, unknown>;
  const type = node.type;
  if (typeof type !== "string") return null;

  if (type === "text" || type === "hardBreak") {
    if (!INLINE_PARENTS.has(parent)) return null;
    if (type === "hardBreak") return parent === "codeBlock" ? null : { type: "hardBreak" };
    if (typeof node.text !== "string" || !node.text) return null;
    const marks = Array.isArray(node.marks)
      ? [...new Set(node.marks.map((m) => (m && typeof m === "object" ? (m as Record<string, unknown>).type : null)).filter((t): t is string => typeof t === "string" && MARKS.has(t)))]
      : [];
    const usable = parent === "codeBlock" ? [] : marks;
    const hl = usable.includes("highlight") && (node.marks as Record<string, unknown>[]).find((m) => m?.type === "highlight");
    const hue = hueOf(hl && (hl.attrs as Record<string, unknown> | undefined)?.color);
    return usable.length
      ? { type: "text", text: node.text, marks: usable.map((t) => ({ type: t as Mark["type"], ...(t === "highlight" && hue !== "butter" ? { attrs: { color: hue } } : {}) })) }
      : { type: "text", text: node.text };
  }

  if (!BLOCK_PARENTS[parent]?.has(type)) return null;
  if (type === "horizontalRule") return { type: "horizontalRule" };

  const kids = Array.isArray(node.content) ? node.content : [];
  const content = kids.map((k) => clean(k, type, budget, depth + 1)).filter((k): k is RNode => !!k);

  switch (type) {
    case "paragraph": {
      const sp = spacingOf(node.attrs);
      return { type, ...(sp ? { attrs: { spacing: sp } } : {}), ...(content.length ? { content } : {}) };
    }
    case "heading": {
      const lv = (node.attrs as Record<string, unknown> | undefined)?.level === 2 ? 2 : 3;
      const sp = spacingOf(node.attrs);
      return { type, attrs: { level: lv, ...(sp ? { spacing: sp } : {}) }, ...(content.length ? { content } : {}) };
    }
    case "codeBlock":
      return { type, ...(content.length ? { content } : {}) };
    case "orderedList": {
      if (!content.length) return null;
      const st = Number((node.attrs as Record<string, unknown> | undefined)?.start);
      return { type, ...(Number.isInteger(st) && st > 1 && st < 10000 ? { attrs: { start: st } } : {}), content };
    }
    case "taskItem":
      if (!content.length) return null;
      return { type, attrs: { checked: (node.attrs as Record<string, unknown> | undefined)?.checked === true }, content };
    case "bulletList":
    case "taskList":
    case "listItem":
    case "blockquote":
      return content.length ? ({ type, content } as RNode) : null;
  }
  return null;
}

export function sanitizeDoc(input: unknown): Doc | null {
  if (!input || typeof input !== "object" || (input as Record<string, unknown>).type !== "doc") return null;
  const kids = (input as Record<string, unknown>).content;
  if (!Array.isArray(kids)) return null;
  const budget = { nodes: 6000 };
  const content = kids.map((k) => clean(k, "doc", budget, 1)).filter((k): k is RNode => !!k);
  if (budget.nodes < 0) return null;
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

export function isRichBody(body: string) {
  return body.startsWith('{"type":"doc"');
}

/** Turns a stored note (rich JSON or legacy plain text) into a document. */
export function toDoc(body: string): Doc {
  if (isRichBody(body)) {
    try {
      const d = sanitizeDoc(JSON.parse(body));
      if (d) return d;
    } catch {
      /* fall through to plain text */
    }
  }
  const paras = body.split(/\n/);
  return {
    type: "doc",
    content: paras.map((line) => (line ? { type: "paragraph", content: [{ type: "text", text: line }] } : { type: "paragraph" })),
  };
}

function textOf(n: RNode, out: string[]) {
  if (n.type === "text") out.push(n.text);
  else if (n.type === "hardBreak") out.push("\n");
  else if ("content" in n && n.content) {
    const block = n.type !== "doc";
    n.content.forEach((c) => textOf(c, out));
    if (block && ["paragraph", "heading", "codeBlock", "horizontalRule"].includes(n.type)) out.push("\n");
  }
}

/** Plain text of a note, one line per block — for search, counters and short previews. */
export function noteText(body: string): string {
  const out: string[] = [];
  textOf(toDoc(body), out);
  return out.join("").replace(/\n{3,}/g, "\n\n").trim();
}

export const countWords = (text: string) => text.match(/\S+/g)?.length ?? 0;

/** Within the limit, or no longer than the version already saved (notes from before there was a limit). */
export function noteFits(body: string, saved = "") {
  const text = noteText(body), words = countWords(text);
  return text.length <= NOTE_TEXT_MAX && (words <= NOTE_WORDS_MAX || words <= countWords(noteText(saved)));
}

/** Readable Markdown version of a note, for downloads. */
export function noteMarkdown(body: string): string {
  const lines: string[] = [];
  const inline = (ns: RNode[] = []) =>
    ns
      .map((n) => {
        if (n.type === "hardBreak") return "  \n";
        if (n.type !== "text") return "";
        let t = n.text;
        const m = new Set((n.marks ?? []).map((x) => x.type));
        if (m.has("code")) t = "`" + t + "`";
        if (m.has("bold")) t = `**${t}**`;
        if (m.has("italic")) t = `_${t}_`;
        if (m.has("strike")) t = `~~${t}~~`;
        if (m.has("underline")) t = `<u>${t}</u>`;
        if (m.has("highlight")) t = `==${t}==`;
        return t;
      })
      .join("");
  const walk = (ns: RNode[], indent: string, quote: string) => {
    for (const n of ns) {
      const pre = quote + indent;
      switch (n.type) {
        case "paragraph":
          lines.push(pre + inline(n.content));
          break;
        case "heading":
          lines.push(pre + "#".repeat(n.attrs.level + 1) + " " + inline(n.content));
          break;
        case "codeBlock":
          lines.push(pre + "```", ...inline(n.content).split("\n").map((l) => pre + l), pre + "```");
          break;
        case "horizontalRule":
          lines.push(pre + "---");
          break;
        case "blockquote":
          walk(n.content, indent, quote + "> ");
          break;
        case "bulletList":
        case "orderedList":
        case "taskList":
          n.content.forEach((li, i) => {
            if (li.type !== "listItem" && li.type !== "taskItem") return;
            const bullet =
              n.type === "orderedList" ? `${((n.attrs?.start ?? 1) as number) + i}. ` : li.type === "taskItem" ? `- [${li.attrs.checked ? "x" : " "}] ` : "- ";
            const [first, ...rest] = li.content;
            if (first?.type === "paragraph") lines.push(pre + bullet + inline(first.content));
            else lines.push(pre + bullet.trimEnd());
            walk(first?.type === "paragraph" ? rest : li.content, indent + "   ", quote);
          });
          break;
      }
    }
  };
  walk(toDoc(body).content, "", "");
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Validates a body sent by the client. Returns the canonical string to store, or an error. */
export function normaliseBody(body: string): { ok: true; body: string; text: string } | { ok: false; error: string } {
  if (body.length > NOTE_BODY_MAX) return { ok: false, error: "That note is too long." };
  let stored = body;
  if (isRichBody(body)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(body);
    } catch {
      return { ok: false, error: "Couldn't read that note." };
    }
    const doc = sanitizeDoc(parsed);
    if (!doc) return { ok: false, error: "Couldn't read that note." };
    stored = JSON.stringify(doc);
  }
  const text = noteText(stored);
  if (text.length > NOTE_TEXT_MAX) return { ok: false, error: `Notes can be at most ${NOTE_TEXT_MAX} characters.` };
  return { ok: true, body: text.trim() ? stored : "", text };
}
