"use client";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Highlight from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extensions";
import { Extension } from "@tiptap/core";
import { HIGHLIGHTS, hueOf, toDoc, type Hue, type Spacing } from "@/lib/richnote";

/** Adds a line-spacing attribute (tight / normal / loose) to paragraphs and headings. */
const LineSpacing = Extension.create({
  name: "lineSpacing",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          spacing: {
            default: null,
            parseHTML: (el) => el.getAttribute("data-spacing"),
            renderHTML: (a) => (a.spacing ? { "data-spacing": a.spacing } : {}),
          },
        },
      },
    ];
  },
});

const HueHighlight = Highlight.extend({
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (el) => { const h = hueOf(el.getAttribute("data-hl")); return h === "butter" ? null : h; },
        renderHTML: (a) => ({ "data-hl": hueOf(a.color) }),
      },
    };
  },
});

/**
 * What a real Backspace does. The editor's own shortcut only covers special cases (joining lines, leaving a list);
 * deleting a letter is normally the browser's job, and a made-up key press never triggers that.
 */
function eraseBack(ed: Editor) {
  ed.commands.focus();
  const { empty, $from, from } = ed.state.selection;
  if (!empty) return void ed.commands.deleteSelection();
  const before = $from.nodeBefore;
  if (!before || !$from.parent.isTextblock) return void ed.commands.keyboardShortcut("Backspace");
  let size = before.nodeSize; // a line break or similar goes in one piece
  if (before.isText) {
    const last = [...new Intl.Segmenter().segment(before.text!)].pop()!.segment;
    size = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(last) ? last.length : [...last].pop()!.length; // whole emoji, not half
  }
  ed.view.dispatch(ed.state.tr.delete(from - size, from).scrollIntoView());
}

const NAV_KEYS = ["Tab", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", "Escape"];

export type EditorOps = {
  insert: (t: string) => void;
  backspace: () => void;
  enter: () => void;
  tab: () => void;
  left: () => void;
  right: () => void;
  clear: () => void;
};

type Props = {
  initial: string;
  onChange: (body: string, text: string) => void;
  onBlur?: () => void;
  placeholder: string;
  label: string;
  locked: boolean;
  opsRef?: Ref<EditorOps>;
  setContentRef?: Ref<(body: string) => void>;
};

export function RichEditor({ initial, onChange, onBlur, placeholder, label, locked, opsRef, setContentRef }: Props) {
  const lockedRef = useRef(locked);
  const bypass = useRef(false);
  lockedRef.current = locked;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onBlurRef = useRef(onBlur);
  onBlurRef.current = onBlur;

  const waiting = useRef<string | null>(null);

  const blocked = () => lockedRef.current && !bypass.current;
  const placeholderRef = useRef(placeholder);
  placeholderRef.current = placeholder;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
      TaskList,
      TaskItem.configure({ nested: true }),
      HueHighlight,
      LineSpacing,
      Placeholder.configure({ placeholder: () => placeholderRef.current }),
    ],
    content: toDoc(initial),
    editorProps: {
      attributes: { class: "rich-note rich-edit", "aria-label": label, "aria-multiline": "true", role: "textbox" },
      handleKeyDown: (_v, e) => blocked() && !NAV_KEYS.includes(e.key),
      handleTextInput: () => blocked(),
      handlePaste: () => lockedRef.current,
      handleDrop: () => lockedRef.current,
      handleDOMEvents: {
        beforeinput: (_v, e) => {
          if (blocked()) {
            e.preventDefault();
            return true;
          }
          return false;
        },
        cut: (_v, e) => {
          if (lockedRef.current) {
            e.preventDefault();
            return true;
          }
          return false;
        },
      },
    },
    onUpdate: ({ editor }) => onChangeRef.current(JSON.stringify(editor.getJSON()), editor.getText()),
    onBlur: () => onBlurRef.current?.(),
  });

  // Phones: don't pop the system keyboard in broken keyboard mode.
  useEffect(() => {
    const dom = editor?.view?.dom as HTMLElement | undefined;
    if (!dom) return;
    if (locked) dom.setAttribute("inputmode", "none");
    else dom.removeAttribute("inputmode");
    dom.dataset.bk = locked ? "on" : "off";
    editor?.view.dispatch(editor.state.tr); // refresh the placeholder text
  }, [editor, locked, placeholder]);

  useImperativeHandle(
    setContentRef,
    () => (body: string) => {
      if (editor) editor.commands.setContent(toDoc(body), { emitUpdate: false });
      else waiting.current = body;
    },
    [editor],
  );
  // The editor starts a moment after the page does. A note that arrived before it must not be dropped.
  useEffect(() => {
    if (!editor || waiting.current === null) return;
    editor.commands.setContent(toDoc(waiting.current), { emitUpdate: false });
    waiting.current = null;
  }, [editor]);

  useImperativeHandle(
    opsRef,
    () => {
      const run = (fn: (ed: Editor) => void) => {
        if (!editor) return;
        bypass.current = true;
        try {
          fn(editor);
        } finally {
          bypass.current = false;
        }
      };
      return {
        insert: (t) => run((ed) => ed.chain().focus().insertContent(t).run()),
        backspace: () => run(eraseBack),
        enter: () => run((ed) => { ed.commands.focus(); ed.commands.keyboardShortcut("Enter"); }),
        tab: () =>
          run((ed) => {
            if (ed.isActive("listItem")) ed.chain().focus().sinkListItem("listItem").run();
            else if (ed.isActive("taskItem")) ed.chain().focus().sinkListItem("taskItem").run();
            else ed.chain().focus().insertContent("  ").run();
          }),
        left: () => run((ed) => ed.chain().focus().setTextSelection(Math.max(1, ed.state.selection.from - 1)).run()),
        right: () => run((ed) => ed.chain().focus().setTextSelection(Math.min(ed.state.doc.content.size - 1, ed.state.selection.to + 1)).run()),
        clear: () => run((ed) => ed.chain().focus().clearContent(true).run()),
      };
    },
    [editor],
  );

  return (
    <div className={`rich-wrap ${locked ? "is-locked" : ""}`}>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}

function B({ on, label, tip, onClick, disabled, children }: { on?: boolean; label: string; tip: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={`rb ${on ? "on" : ""}`}
      aria-label={label}
      aria-pressed={on === undefined ? undefined : on}
      title={tip}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

const HUE_KEY = "pepper-highlighter";

/** "H" highlights with the colour used last; the arrow next to it opens the other colours. */
function HighlightButton({ editor, on, hue }: { editor: Editor; on: boolean; hue: Hue }) {
  const [pen, setPen] = useState<Hue>("butter");
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => { try { setPen(hueOf(localStorage.getItem(HUE_KEY))); } catch { /* blocked */ } }, []);
  const place = () => {
    const r = box.current!.getBoundingClientRect();
    return { left: Math.max(8, Math.min(r.left, innerWidth - 246)), top: r.bottom + 6 };
  };
  const isOpen = !!at;
  useEffect(() => {
    if (!isOpen) return;
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setAt(null); };
    const follow = () => setAt(place());
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setAt(null); box.current?.querySelector<HTMLElement>(".rb-more")?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    window.addEventListener("scroll", follow, true); // the menu is pinned to the screen: keep it by its button
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [isOpen]);
  const paint = (h: Hue) => editor.chain().focus(undefined, { scrollIntoView: false }).setMark("highlight", { color: h === "butter" ? null : h }).run();
  const clear = () => editor.chain().focus(undefined, { scrollIntoView: false }).unsetHighlight().run();
  return (
    <span className="rb-hlbox" ref={box}>
      <B on={on} label="Highlight" tip={`Highlight in ${pen}`} onClick={() => (on ? clear() : paint(pen))}><span className="rb-hl" data-hl={pen}>H</span></B>
      <button type="button" className="rb rb-more" aria-label="Highlight colours" aria-expanded={!!at} title="Highlight colours" onMouseDown={(e) => e.preventDefault()} onClick={() => setAt(at ? null : place())}>▾</button>
      {at && (
        <span className="rb-hues" role="group" aria-label="Highlight colours" style={at}>
          {HIGHLIGHTS.map((h) => (
            <button key={h} type="button" className="rb-hue" data-hl={h} title={h[0].toUpperCase() + h.slice(1)} aria-label={h} aria-pressed={on && hue === h} onMouseDown={(e) => e.preventDefault()}
              onClick={() => { setPen(h); try { localStorage.setItem(HUE_KEY, h); } catch { /* blocked */ } paint(h); setAt(null); }}>{on && hue === h ? "✓" : ""}</button>
          ))}
          <button type="button" className="rb-hue none" title="No highlight" aria-label="No highlight" disabled={!on} onMouseDown={(e) => e.preventDefault()} onClick={() => { clear(); setAt(null); }}>✕</button>
        </span>
      )}
    </span>
  );
}

function Toolbar({ editor }: { editor: Editor | null }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: ed }) =>
      ed
        ? {
            bold: ed.isActive("bold"),
            italic: ed.isActive("italic"),
            underline: ed.isActive("underline"),
            strike: ed.isActive("strike"),
            highlight: ed.isActive("highlight"),
            hue: hueOf(ed.getAttributes("highlight").color),
            code: ed.isActive("code"),
            bullet: ed.isActive("bulletList"),
            ordered: ed.isActive("orderedList"),
            task: ed.isActive("taskList"),
            quote: ed.isActive("blockquote"),
            codeBlock: ed.isActive("codeBlock"),
            h2: ed.isActive("heading", { level: 2 }),
            h3: ed.isActive("heading", { level: 3 }),
            spacing: ((ed.getAttributes("paragraph").spacing || ed.getAttributes("heading").spacing || "normal") as Spacing),
            inList: ed.isActive("listItem") || ed.isActive("taskItem"),
            canUndo: ed.can().undo(),
            canRedo: ed.can().redo(),
          }
        : null,
  });
  if (!editor || !s) return <div className="rich-bar" aria-hidden />;
  const c = () => editor.chain().focus();
  const item = editor.isActive("taskItem") ? "taskItem" : "listItem";
  const style = s.h2 ? "h2" : s.h3 ? "h3" : "p";

  return (
    <div className="rich-bar" role="toolbar" aria-label="Formatting">
      <div className="rb-group">
        <B label="Undo" tip="Undo (Ctrl+Z)" onClick={() => c().undo().run()} disabled={!s.canUndo}>↶</B>
        <B label="Redo" tip="Redo (Ctrl+Shift+Z)" onClick={() => c().redo().run()} disabled={!s.canRedo}>↷</B>
      </div>
      <div className="rb-group">
        <select
          className="rb-select"
          aria-label="Text style"
          title="Text style"
          value={style}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "p") c().setParagraph().run();
            else c().setHeading({ level: v === "h2" ? 2 : 3 }).run();
          }}
        >
          <option value="p">Normal text</option>
          <option value="h2">Heading</option>
          <option value="h3">Subheading</option>
        </select>
      </div>
      <div className="rb-group">
        <B on={s.bold} label="Bold" tip="Bold (Ctrl+B)" onClick={() => c().toggleBold().run()}><b>B</b></B>
        <B on={s.italic} label="Italic" tip="Italic (Ctrl+I)" onClick={() => c().toggleItalic().run()}><i>I</i></B>
        <B on={s.underline} label="Underline" tip="Underline (Ctrl+U)" onClick={() => c().toggleUnderline().run()}><u>U</u></B>
        <B on={s.strike} label="Strikethrough" tip="Strikethrough (Ctrl+Shift+S)" onClick={() => c().toggleStrike().run()}><s>S</s></B>
        <HighlightButton editor={editor} on={s.highlight} hue={s.hue} />
        <B on={s.code} label="Inline code" tip="Inline code, for commands like git push (Ctrl+E)" onClick={() => c().toggleCode().run()}><span className="mono">{"<>"}</span></B>
      </div>
      <div className="rb-group">
        <B on={s.bullet} label="Bullet list" tip="Bullet list (start a line with - and a space)" onClick={() => c().toggleBulletList().run()}>•≡</B>
        <B on={s.ordered} label="Numbered list" tip="Numbered list (start a line with 1. and a space)" onClick={() => c().toggleOrderedList().run()}>1≡</B>
        <B on={s.task} label="Checklist" tip="Checklist — tick items off as you revise" onClick={() => c().toggleTaskList().run()}>✓≡</B>
        <B label="Indent" tip="Indent a list item (Tab)" onClick={() => c().sinkListItem(item).run()} disabled={!s.inList}>⇥</B>
        <B label="Outdent" tip="Outdent a list item (Shift+Tab)" onClick={() => c().liftListItem(item).run()} disabled={!s.inList}>⇤</B>
      </div>
      <div className="rb-group">
        <B on={s.quote} label="Quote" tip="Quote block" onClick={() => c().toggleBlockquote().run()}>❝</B>
        <B on={s.codeBlock} label="Code block" tip="Code block, for multi-line commands or output" onClick={() => c().toggleCodeBlock().run()}><span className="mono">{"{ }"}</span></B>
        <B label="Divider" tip="Insert a divider line" onClick={() => c().setHorizontalRule().run()}>―</B>
      </div>
      <div className="rb-group">
        <select
          className="rb-select"
          aria-label="Line spacing"
          title="Line spacing for the selected lines"
          value={s.spacing}
          onChange={(e) => {
            const v = e.target.value === "normal" ? null : e.target.value;
            c().updateAttributes("paragraph", { spacing: v }).updateAttributes("heading", { spacing: v }).run();
          }}
        >
          <option value="tight">Spacing: tight</option>
          <option value="normal">Spacing: normal</option>
          <option value="loose">Spacing: roomy</option>
        </select>
        <B label="Clear formatting" tip="Clear formatting from the selection" onClick={() => c().unsetAllMarks().clearNodes().run()}>⌫ fmt</B>
      </div>
    </div>
  );
}
