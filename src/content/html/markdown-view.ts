import { highlightMarkdown } from "../markdown-highlight";
import { escapeHtml } from "./escape";

/**
 * The gallery's Markdown view (spec 008) as one escaped HTML string: the file verbatim, its runs wrapped in
 * `<span class="md-…">`. With the tags removed and the entities decoded it is the file, byte for byte (tested).
 */
export function markdownViewHtml(body: string): string {
  return markdownViewLines(body).join("\n");
}

/** The same, one HTML string per line of the file (spec 009 wraps each line to show fewer on a phone). */
export function markdownViewLines(body: string): string[] {
  return highlightMarkdown(body).map((line) =>
    line.map((t) => (t.kind === "text" ? escapeHtml(t.text) : `<span class="md-${t.kind}">${escapeHtml(t.text)}</span>`)).join(""),
  );
}
