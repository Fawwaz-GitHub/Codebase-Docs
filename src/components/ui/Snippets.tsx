import type { ReactNode } from "react";
import type { Root, RootContent } from "mdast";

/**
 * Renders the maintainer's snippets markdown (mdast, parsed at build time) as plain React:
 * headings, paragraphs, lists, quotes, emphasis, inline code and code blocks. Raw HTML is shown as
 * text, never injected; links keep only their text (the outputs are quoted, not a way off the page).
 * Headings start at h4: the section's h2 and the panel's h3 come first.
 */
export function Snippets({ tree, label }: { tree: Root; label: string }) {
  return (
    <div className="snippets" tabIndex={0} role="region" aria-label={label}>
      {tree.children.map((n, i) => block(n, i))}
    </div>
  );
}

function block(node: RootContent, key: number): ReactNode {
  switch (node.type) {
    case "heading": {
      const Tag = (`h${Math.min(6, node.depth + 3)}` as "h4" | "h5" | "h6");
      return <Tag key={key}>{inline(node.children)}</Tag>;
    }
    case "paragraph":
      return <p key={key}>{inline(node.children)}</p>;
    case "list": {
      const items = node.children.map((li, i) => <li key={i}>{li.children.map((c, j) => block(c, j))}</li>);
      return node.ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>;
    }
    case "blockquote":
      return <blockquote key={key}>{node.children.map((c, i) => block(c, i))}</blockquote>;
    case "code":
      return (
        <pre key={key}>
          <code>{node.value}</code>
        </pre>
      );
    case "thematicBreak":
      return <hr key={key} />;
    case "html":
      return <p key={key}>{node.value}</p>;
    default:
      return <p key={key}>{text(node)}</p>;
  }
}

function inline(nodes: RootContent[]): ReactNode[] {
  return nodes.map((n, i) => {
    switch (n.type) {
      case "text":
      case "html":
        return n.value;
      case "inlineCode":
        return <code key={i}>{n.value}</code>;
      case "strong":
        return <strong key={i}>{inline(n.children)}</strong>;
      case "emphasis":
        return <em key={i}>{inline(n.children)}</em>;
      case "break":
        return <br key={i} />;
      default:
        return text(n);
    }
  });
}

function text(node: RootContent): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if ("children" in node) return (node.children as RootContent[]).map(text).join("");
  return "";
}
