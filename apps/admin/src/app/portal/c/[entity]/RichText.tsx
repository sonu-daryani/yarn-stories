"use client";

import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";

// The page is stored as Markdown (the shop renders it), so the editor reads and writes
// Markdown. Only formatting the shop can display is switched on.
const allowedLink = (url: string) => /^(\/(?!\/)|https:\/\/|mailto:|tel:|#)/.test(url);

const OFF = { h2: false, h3: false, bold: false, italic: false, ul: false, ol: false, link: false, undo: false, redo: false };

export function RichText({ name, value }: { name: string; value: string }) {
  const [md, setMd] = useState(value);
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");

  const editor = useEditor({
    immediatelyRender: false, // the editor only exists in the browser
    content: value,
    contentType: "markdown",
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        blockquote: false, codeBlock: false, code: false, strike: false, horizontalRule: false, underline: false,
        link: { openOnClick: false, autolink: false, isAllowedUri: (url) => allowedLink(url) },
      }),
      Markdown,
    ],
    editorProps: { attributes: { class: "rte-content", "aria-label": "Page content" } },
    onUpdate: ({ editor: e }) => setMd(e.getMarkdown()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: !!e?.isActive("heading", { level: 2 }), h3: !!e?.isActive("heading", { level: 3 }),
      bold: !!e?.isActive("bold"), italic: !!e?.isActive("italic"),
      ul: !!e?.isActive("bulletList"), ol: !!e?.isActive("orderedList"), link: !!e?.isActive("link"),
      undo: !!e?.can().undo(), redo: !!e?.can().redo(),
    }),
  });

  const on = state ?? OFF;
  if (!editor) return <div className="rte"><input type="hidden" name={name} value={md} /><div className="rte-content rte-loading">Loading editor…</div></div>;
  const chain = () => editor.chain().focus();
  const btn = (label: string, active: boolean, run: () => void, title: string, disabled = false) => (
    <button type="button" className={active ? "on" : ""} title={title} aria-label={title} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={run}>{label}</button>
  );

  function applyLink() {
    const url = href.trim();
    if (!url) chain().extendMarkRange("link").unsetLink().run();
    else if (allowedLink(url)) chain().extendMarkRange("link").setLink({ href: url }).run();
    else return;
    setLinkOpen(false);
    setHref("");
  }

  return (
    <div className="rte">
      <input type="hidden" name={name} value={md} />
      <div className="rte-bar" role="toolbar" aria-label="Formatting">
        {btn("H2", on.h2, () => chain().toggleHeading({ level: 2 }).run(), "Heading")}
        {btn("H3", on.h3, () => chain().toggleHeading({ level: 3 }).run(), "Smaller heading")}
        <i />
        {btn("B", on.bold, () => chain().toggleBold().run(), "Bold")}
        {btn("I", on.italic, () => chain().toggleItalic().run(), "Italic")}
        <i />
        {btn("• List", on.ul, () => chain().toggleBulletList().run(), "Bulleted list")}
        {btn("1. List", on.ol, () => chain().toggleOrderedList().run(), "Numbered list")}
        <i />
        {btn("Link", on.link, () => { setHref(editor.getAttributes("link").href ?? ""); setLinkOpen((v) => !v); }, "Link")}
        <i />
        {btn("Undo", false, () => chain().undo().run(), "Undo", !on.undo)}
        {btn("Redo", false, () => chain().redo().run(), "Redo", !on.redo)}
      </div>
      {linkOpen && (
        <div className="rte-link">
          <input type="text" value={href} placeholder="https://… or /shop (empty removes the link)" onChange={(e) => setHref(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyLink())} autoFocus />
          <button type="button" className="small-button" onClick={applyLink}>Apply</button>
          {href.trim() && !allowedLink(href.trim()) && <small>Use https://, a /path, mailto: or tel:.</small>}
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
