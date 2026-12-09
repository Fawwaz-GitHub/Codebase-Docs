/*
 * A small Markdown highlighter for the template gallery's Markdown view (spec 008, G5): build time, no dependency.
 * It only labels runs of the source; it never changes a character, so the tokens of a file joined back together
 * are the file itself (tested). Rendering stays React, so every run is escaped text.
 */

export type TokenKind =
  | "text"
  | "heading"
  | "marker" // list bullet or number, block-quote ">", task box
  | "fence" // a fence line and the code inside it
  | "code" // inline `code`
  | "strong"
  | "link"
  | "comment" // <!-- … -->
  | "placeholder" // <Name>, <what goes here>
  | "todo" // TODO:
  | "rule" // ---, table separator rows
  | "pipe"; // a table's | cell borders

export interface Token {
  kind: TokenKind;
  text: string;
}

const INLINE =
  /(`[^`\n]+`)|(<!--.*?-->)|(<[A-Za-z][^<>\n]*>)|(\*\*[^*\n]+\*\*)|(\[[^\]\n]*\]\([^)\n]*\))|(TODO:)|(\|)/g;
const INLINE_KINDS: TokenKind[] = ["code", "comment", "placeholder", "strong", "link", "todo", "pipe"];

function inline(text: string, out: Token[]): void {
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: "text", text: text.slice(last, at) });
    const group = m.slice(1).findIndex((g) => g !== undefined);
    out.push({ kind: INLINE_KINDS[group], text: m[0] });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
}

/** One array of tokens per source line (the line breaks themselves are not in the tokens). */
export function highlightMarkdown(source: string): Token[][] {
  const lines: Token[][] = [];
  let fence: string | null = null;
  let comment = false;
  for (const line of source.split("\n")) {
    const out: Token[] = [];
    const fenceMark = /^\s*(```+|~~~+)/.exec(line);
    if (fence !== null) {
      out.push({ kind: "fence", text: line });
      if (fenceMark && fenceMark[1].startsWith(fence)) fence = null;
    } else if (comment) {
      const end = line.indexOf("-->");
      if (end < 0) out.push({ kind: "comment", text: line });
      else {
        out.push({ kind: "comment", text: line.slice(0, end + 3) });
        comment = false;
        inline(line.slice(end + 3), out);
      }
    } else if (fenceMark) {
      fence = fenceMark[1];
      out.push({ kind: "fence", text: line });
    } else if (/^#{1,6}(\s|$)/.test(line)) {
      out.push({ kind: "heading", text: line });
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line) || /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-*:?\s*$/.test(line)) {
      out.push({ kind: "rule", text: line });
    } else {
      const lead = /^(\s*)((?:>\s?)+|[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+)/.exec(line);
      let rest = line;
      if (lead) {
        if (lead[1]) out.push({ kind: "text", text: lead[1] });
        out.push({ kind: "marker", text: lead[2] });
        rest = line.slice(lead[0].length);
      }
      const open = rest.lastIndexOf("<!--");
      if (open >= 0 && rest.indexOf("-->", open) < 0) {
        inline(rest.slice(0, open), out);
        out.push({ kind: "comment", text: rest.slice(open) });
        comment = true;
      } else inline(rest, out);
    }
    lines.push(out);
  }
  return lines;
}

/** The source again, from the tokens: the round trip the tests hold the highlighter to. */
export const joinTokens = (lines: Token[][]): string => lines.map((l) => l.map((t) => t.text).join("")).join("\n");
