import { Rich } from "../Rich";
import type { Block } from "@/content/endterm/types";

export function Blocks({ items }: { items: Block[] }) {
  return (
    <div className="wr-blocks">
      {items.map((b, i) => {
        if (typeof b === "string") return <p key={i}><Rich text={b} /></p>;
        if ("list" in b) return <ul key={i}>{b.list.map((x, n) => <li key={n}><Rich text={x} /></li>)}</ul>;
        if ("code" in b) return <pre key={i} className="wr-code"><code>{b.code}</code></pre>;
        if ("cards" in b) return (
          <ul key={i} className="wr-cards">
            {b.cards.map((c) => <li key={c.id}><b>{c.id}</b><p>{c.title && <><strong>{c.title}.</strong> </>}<Rich text={c.text} /></p></li>)}
          </ul>
        );
        return (
          <div key={i} className="wr-table"><table>
            <thead><tr>{b.table.head.map((h, n) => <th key={n} scope="col">{h}</th>)}</tr></thead>
            <tbody>{b.table.rows.map((r, n) => <tr key={n}>{r.map((x, m) => m ? <td key={m}><Rich text={x} /></td> : <th key={m} scope="row"><Rich text={x} /></th>)}</tr>)}</tbody>
          </table></div>
        );
      })}
    </div>
  );
}

const strip = (t: string) => t.replace(/\*\*/g, "");
/** The same blocks as plain text, for copying. */
export const blocksText = (items: Block[]): string => items.map((b) => {
  if (typeof b === "string") return strip(b);
  if ("list" in b) return b.list.map((x) => `- ${strip(x)}`).join("\n");
  if ("code" in b) return b.code;
  if ("cards" in b) return b.cards.map((c) => `${c.id}. ${c.title ? `${c.title}: ` : ""}${strip(c.text)}`).join("\n");
  return [b.table.head, ...b.table.rows].map((r) => r.map((x) => strip(x)).join(" | ")).join("\n");
}).join("\n\n");
