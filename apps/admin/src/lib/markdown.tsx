import { Fragment, type ReactNode } from "react";

// A small Markdown reader for the shop's pages: headings, paragraphs, lists, bold, italic
// and links. It builds React elements and never inserts raw HTML, so page text typed in
// the admin cannot add scripts. Links must be paths, https, mailto or tel.

const safeHref = (h: string) => /^(\/(?!\/)|https:\/\/|mailto:|tel:|#)/.test(h);

// Editors write \* and \_ for literal characters; show them without the backslash.
const unescape = (t: string) => t.replace(/\\([\\`*_{}[\]()#+\-.!>~|])/g, "$1");

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|(?:\*\*|__)([^*_]+)(?:\*\*|__)|(?:\*|\b_)([^*_]+)(?:\*|_\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(unescape(text.slice(last, m.index)));
    const k = `${key}-${i++}`;
    if (m[1] !== undefined) {
      out.push(safeHref(m[2]) ? (
        <a key={k} href={m[2]} {...(m[2].startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{m[1]}</a>
      ) : m[1]);
    } else if (m[3] !== undefined) out.push(<strong key={k}>{m[3]}</strong>);
    else out.push(<em key={k}>{m[4]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(unescape(text.slice(last)));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const blocks: ReactNode[] = [];
  const lines = source.replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, ""));
  let i = 0;
  let n = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const key = `b${n++}`;
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const Tag = (`h${Math.max(2, h[1].length)}` as "h2" | "h3"); // the page title is the h1
      blocks.push(<Tag key={key}>{inline(h[2], key)}</Tag>);
      i++;
    } else if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/).test(lines[i])) {
        items.push(lines[i].replace(ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/, ""));
        i++;
      }
      const List = ordered ? "ol" : "ul";
      blocks.push(<List key={key}>{items.map((t, j) => <li key={j}>{inline(t, `${key}-${j}`)}</li>)}</List>);
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|\s*[-*]\s|\s*\d+\.\s)/.test(lines[i])) para.push(lines[i++]);
      blocks.push(<p key={key}>{para.map((t, j) => <Fragment key={j}>{j > 0 && <br />}{inline(t, `${key}-${j}`)}</Fragment>)}</p>);
    }
  }
  return <>{blocks}</>;
}
