import { Fragment, type ReactNode } from "react";

const TOKEN = /(`[^`]+`)|(\*\*(?:[^*]|\*(?!\*))+\*\*)|(\[[^\]]+\]\([^)\s]+\))|(==[^=]+==)|(_[^_\s][^_]*_(?=[\s.,;:!?)]|$))|(\*[^*\s](?:[^*]*[^*\s])?\*(?=[\s.,;:!?)'’—-]|$))/g;

export function renderRich(text: string, keyPrefix = "r"): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const tok = m[0];
    const key = `${keyPrefix}-${i++}`;
    if (m[1]) out.push(<code key={key}>{tok.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={key}>{renderRich(tok.slice(2, -2), key)}</strong>);
    else if (m[3]) {
      const mm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok)!;
      const href = mm[2];
      const ext = /^https?:/.test(href);
      out.push(
        <a key={key} href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {renderRich(mm[1], key)}
        </a>,
      );
    } else if (m[4]) out.push(<mark key={key} className="hl">{tok.slice(2, -2)}</mark>);
    else if ((m[5] || m[6]) && (start === 0 || /[\s(“"'‘—-]/.test(text[start - 1]))) out.push(<em key={key}>{renderRich(tok.slice(1, -1), key)}</em>);
    else out.push(tok);
    last = start + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Rich({ text }: { text: string }) {
  return <Fragment>{renderRich(text)}</Fragment>;
}

export function RichP({ items, className }: { items: string[]; className?: string }) {
  return (
    <>
      {items.map((t, i) => (
        <p key={i} className={className}>
          <Rich text={t} />
        </p>
      ))}
    </>
  );
}

/** Plain-text version (for titles, meta). */
export function plain(text: string) {
  return text.replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/==([^=]+)==/g, "$1").replace(/(^|\s)\*([^*\s][^*]*)\*/g, "$1$2");
}
