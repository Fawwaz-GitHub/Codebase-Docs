import type { Heading, PhrasingContent, Root, RootContent, Table, TableCell } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { Inline } from "./schema";

/** Markdown → mdast with GFM tables. */
export function parseMarkdown(source: string): Root {
  return unified().use(remarkParse).use(remarkGfm).parse(source);
}

/** Plain text of any node. */
export function toText(node: RootContent | Root | TableCell): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if ("children" in node) return (node.children as RootContent[]).map(toText).join("");
  return "";
}

/** Flatten phrasing content into inline runs; links and other wrappers keep their text. */
export function toInline(nodes: PhrasingContent[]): Inline {
  const out: Inline = [];
  const push = (kind: Inline[number]["kind"], value: string) => {
    if (!value) return;
    const last = out[out.length - 1];
    if (last && last.kind === kind && kind !== "code") last.value += value;
    else out.push({ kind, value });
  };
  for (const node of nodes) {
    switch (node.type) {
      case "text":
        push("text", node.value);
        break;
      case "inlineCode":
        push("code", node.value);
        break;
      case "strong":
        push("strong", toText(node));
        break;
      case "emphasis":
        push("emphasis", toText(node));
        break;
      case "break":
        push("text", " ");
        break;
      default:
        push("text", toText(node as RootContent));
    }
  }
  // Trim outer whitespace so cells compare cleanly.
  if (out[0]?.kind === "text") out[0].value = out[0].value.trimStart();
  const end = out[out.length - 1];
  if (end?.kind === "text") end.value = end.value.trimEnd();
  return out.filter((run) => run.value.length > 0);
}

export function inlineText(inline: Inline): string {
  return inline.map((run) => run.value).join("");
}

/** Code spans in a cell, e.g. ["docs/ARCHITECTURE.md"]. */
export function inlineCodes(inline: Inline): string[] {
  return inline.filter((run) => run.kind === "code").map((run) => run.value);
}

export interface Section {
  heading: string;
  depth: number;
  nodes: RootContent[];
}

/** Split a document into sections at headings of the given depth (content before the first is dropped). */
export function sectionsAt(root: Root, depth: number): Section[] {
  const sections: Section[] = [];
  let current: Section | null = null;
  for (const node of root.children) {
    if (node.type === "heading" && (node as Heading).depth <= depth) {
      current = (node as Heading).depth === depth ? { heading: toText(node).trim(), depth, nodes: [] } : null;
      if (current) sections.push(current);
      continue;
    }
    current?.nodes.push(node);
  }
  return sections;
}

export function tablesIn(nodes: RootContent[]): Table[] {
  return nodes.filter((node): node is Table => node.type === "table");
}

export interface TableData {
  header: string[];
  rows: TableCell[][];
}

export function tableData(table: Table): TableData {
  const [head, ...body] = table.children;
  return {
    header: (head?.children ?? []).map((cell) => toText(cell).trim()),
    rows: body.map((row) => row.children),
  };
}
