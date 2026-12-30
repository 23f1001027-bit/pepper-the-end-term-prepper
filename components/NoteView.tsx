import type { ReactNode } from "react";
import { hueOf, toDoc, type RNode } from "@/lib/richnote";

/** Renders a stored note as React elements. Only the allow-listed node types exist, so nothing here can inject HTML. */
function renderNode(n: RNode, key: number): ReactNode {
  switch (n.type) {
    case "text": {
      let el: ReactNode = n.text;
      for (const m of n.marks ?? []) {
        if (m.type === "bold") el = <strong>{el}</strong>;
        else if (m.type === "italic") el = <em>{el}</em>;
        else if (m.type === "underline") el = <u>{el}</u>;
        else if (m.type === "strike") el = <s>{el}</s>;
        else if (m.type === "code") el = <code>{el}</code>;
        else if (m.type === "highlight") el = <mark data-hl={hueOf(m.attrs?.color)}>{el}</mark>;
      }
      return <span key={key}>{el}</span>;
    }
    case "hardBreak":
      return <br key={key} />;
    case "paragraph":
      return <p key={key} data-spacing={n.attrs?.spacing}>{kids(n.content)}</p>;
    case "heading":
      return n.attrs.level === 2
        ? <h3 key={key} data-spacing={n.attrs.spacing}>{kids(n.content)}</h3>
        : <h4 key={key} data-spacing={n.attrs.spacing}>{kids(n.content)}</h4>;
    case "bulletList":
      return <ul key={key}>{kids(n.content)}</ul>;
    case "orderedList":
      return <ol key={key} start={n.attrs?.start}>{kids(n.content)}</ol>;
    case "listItem":
      return <li key={key}>{kids(n.content)}</li>;
    case "taskList":
      return <ul key={key} data-type="taskList">{kids(n.content)}</ul>;
    case "taskItem":
      return (
        <li key={key} data-checked={n.attrs.checked ? "true" : "false"}>
          <span className="rn-check" aria-label={n.attrs.checked ? "done" : "not done"}>{n.attrs.checked ? "☑" : "☐"}</span>
          <div>{kids(n.content)}</div>
        </li>
      );
    case "blockquote":
      return <blockquote key={key}>{kids(n.content)}</blockquote>;
    case "codeBlock":
      return <pre key={key}><code>{kids(n.content)}</code></pre>;
    case "horizontalRule":
      return <hr key={key} />;
    default:
      return null;
  }
}

function kids(ns?: RNode[]) {
  return ns?.map((c, i) => renderNode(c, i));
}

export function NoteView({ body, className = "" }: { body: string; className?: string }) {
  const doc = toDoc(body);
  return <div className={`rich-note ${className}`}>{kids(doc.content)}</div>;
}
