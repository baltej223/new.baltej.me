import { Fragment } from "react";
import s from "./rich.module.css";

const FOCUS = /<Focus>([\s\S]*?)<\/Focus>/g;

/**
 * Renders content strings with inline emphasis markup:
 *   "A <Focus>key-value database</Focus> with ..."
 * Only <Focus> is recognised; everything else is plain text (never raw HTML).
 */
export default function Rich({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(FOCUS)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(
      <strong key={m.index} className={s.focus}>
        {m[1]}
      </strong>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}

/** Plain-text version (for metadata, aria labels). */
export const plain = (text: string) => text.replace(FOCUS, "$1");
