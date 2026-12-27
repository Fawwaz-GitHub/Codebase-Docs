import type { PhrasingContent, Root, RootContent } from "mdast";
import { escapeHtml } from "./escape";

/*
 * Markdown (mdast) → one escaped HTML string, for the Snippets view (spec 005) and the gallery's Rendered view
 * (spec 008): headings from h4, paragraphs, lists, quotes, tables, emphasis, inline code and code blocks. Raw HTML
 * shows as text and links keep only their text: nothing from the Markdown is ever injected. A string rather than
 * React elements because Next.js repeats the server tree as RSC data in the page, where a string costs its length
 * once and a tree of elements several times that.
 */
export function snippetsHtml(tree: Root): string {
  return tree.children.map(block).join("");
}

function block(node: RootContent): string {
  switch (node.type) {
    case "heading": {
      const tag = `h${Math.min(6, node.depth + 3)}`;
      return `<${tag}>${inline(node.children)}</${tag}>`;
    }
    case "paragraph":
      return `<p>${inline(node.children)}</p>`;
    case "list": {
      const tag = node.ordered ? "ol" : "ul";
      return `<${tag}>${node.children.map((li) => `<li>${li.children.map(block).join("")}</li>`).join("")}</${tag}>`;
    }
    case "blockquote":
      return `<blockquote>${node.children.map(block).join("")}</blockquote>`;
    case "code":
      return `<pre><code>${escapeHtml(node.value)}</code></pre>`;
    case "table": {
      const [head, ...rows] = node.children;
      const cells = (tag: string, row: typeof head) => row.children.map((c) => `<${tag}>${inline(c.children)}</${tag}>`).join("");
      return (
        `<div class="snippets__table"><table>` +
        (head ? `<thead><tr>${cells("th", head)}</tr></thead>` : "") +
        `<tbody>${rows.map((r) => `<tr>${cells("td", r)}</tr>`).join("")}</tbody></table></div>`
      );
    }
    case "thematicBreak":
      return "<hr/>";
    case "html":
      return `<p>${escapeHtml(node.value)}</p>`;
    default:
      return `<p>${escapeHtml(text(node))}</p>`;
  }
}

function inline(nodes: PhrasingContent[]): string {
  return nodes
    .map((n) => {
      switch (n.type) {
        case "text":
        case "html":
          return escapeHtml(n.value);
        case "inlineCode":
          return `<code>${escapeHtml(n.value)}</code>`;
        case "strong":
          return `<strong>${inline(n.children)}</strong>`;
        case "emphasis":
          return `<em>${inline(n.children)}</em>`;
        case "break":
          return "<br/>";
        default:
          return escapeHtml(text(n as RootContent));
      }
    })
    .join("");
}

function text(node: RootContent): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if ("children" in node) return (node.children as RootContent[]).map(text).join("");
  return "";
}
