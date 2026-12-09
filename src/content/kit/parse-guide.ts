import type { RootContent, Table } from "mdast";
import { KitContentError } from "./errors";
import { parseMarkdown, toText } from "./markdown";

export const GUIDE_PATH = "guide/AI_ERA_CODEBASE_DOCS_GUIDE.md";

export interface GuideLayer {
  n: number;
  name: string;
  /** The inline-code paths in the "Key files" cell, e.g. "docs/specs/"; plain words ("PR template") are left out. */
  files: string[];
}

/** "**1. Why**" → { n: 1, name: "Why" }. */
const LAYER = /^(\d+)\.\s*(.+)$/;

/**
 * The guide's "Five Layers of Project Context" table (spec 006): found by its heading and column names, not by line,
 * so prose around it can change. Fails when the heading, the table, its columns or a numbered row is missing.
 * Returns the layers and the heading's GitHub anchor (for the link to the guide).
 */
export function parseGuideLayers(source: string): { anchor: string; layers: GuideLayer[] } {
  const tree = parseMarkdown(source);
  const at = tree.children.findIndex(
    (node) => node.type === "heading" && node.depth === 2 && /layers of project context/i.test(toText(node)),
  );
  if (at < 0) throw new KitContentError(GUIDE_PATH, 'no "## … Layers of Project Context" heading found');
  const heading = toText(tree.children[at]);

  let table: Table | undefined;
  for (const node of tree.children.slice(at + 1)) {
    if (node.type === "heading" && node.depth <= 2) break;
    if (node.type === "table") {
      table = node;
      break;
    }
  }
  if (!table) throw new KitContentError(GUIDE_PATH, `no table under "${heading}"`);

  const [head, ...rows] = table.children;
  const columns = head.children.map((cell) => toText(cell).trim().toLowerCase());
  const nameCol = columns.indexOf("layer");
  const filesCol = columns.indexOf("key files");
  if (nameCol < 0 || filesCol < 0) {
    throw new KitContentError(GUIDE_PATH, `the layers table needs "Layer" and "Key files" columns (found: ${columns.join(", ")})`);
  }

  const layers = rows.map((row, i) => {
    const label = toText(row.children[nameCol]).trim();
    const match = LAYER.exec(label);
    if (!match) throw new KitContentError(GUIDE_PATH, `layers table row ${i + 1}: "${label}" isn't "N. Name"`);
    const n = Number(match[1]);
    if (n !== i + 1) throw new KitContentError(GUIDE_PATH, `layers are not numbered 1…${rows.length} in order (found ${n} at row ${i + 1})`);
    const files = (row.children[filesCol]?.children ?? []).filter((c) => c.type === "inlineCode").map((c) => c.value);
    return { n, name: match[2].trim(), files };
  });
  return { anchor: githubAnchor(heading), layers };
}

/** GitHub's heading anchor: lower case, punctuation dropped, spaces to hyphens ("4. The Five Layers" → "4-the-five-layers"). */
export function githubAnchor(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

export const FILE_GUIDE_PATH = "skills/codebase-docs/references/file-guide.md";

/** The file guide's "## <file>" headings with their GitHub anchors (spec 007: links for files with no template). */
export function parseFileGuideHeadings(source: string): { heading: string; anchor: string }[] {
  const tree = parseMarkdown(source);
  const headings = tree.children
    .filter((node) => node.type === "heading" && node.depth === 2)
    .map((node) => toText(node).trim())
    .filter((heading) => heading.toLowerCase() !== "contents");
  if (headings.length === 0) throw new KitContentError(FILE_GUIDE_PATH, 'no "## <file>" headings found');
  return headings.map((heading) => ({ heading, anchor: githubAnchor(heading) }));
}

/**
 * The tool-specific files the file guide says must point to AGENTS.md (spec 011): the code spans in the first
 * paragraph under its "## … tool-specific files" heading, e.g. ["CLAUDE.md", ".cursorrules", ".cursor/rules/", …].
 */
export function parseFileGuidePointers(source: string): { heading: string; files: string[] } {
  const nodes = parseMarkdown(source).children;
  const at = nodes.findIndex((n) => n.type === "heading" && n.depth === 2 && /tool-specific files$/i.test(toText(n).trim()));
  const para = at >= 0 ? nodes[at + 1] : undefined;
  if (!para || para.type !== "paragraph") {
    throw new KitContentError(FILE_GUIDE_PATH, 'no "## … tool-specific files" heading followed by the list of files');
  }
  const files: string[] = [];
  const walk = (n: RootContent) => {
    if (n.type === "inlineCode") files.push(n.value);
    else if ("children" in n) (n.children as RootContent[]).forEach(walk);
  };
  para.children.forEach((c) => walk(c as RootContent));
  if (files.length === 0) throw new KitContentError(FILE_GUIDE_PATH, `"${toText(nodes[at]!).trim()}": no file names in backticks under it`);
  if (!/must:.*pointer to agents\.md/i.test(toText(nodes[at + 2] ?? para) + toText(nodes[at + 3] ?? para))) {
    throw new KitContentError(FILE_GUIDE_PATH, `"${toText(nodes[at]!).trim()}" no longer says these files must be a pointer to AGENTS.md`);
  }
  return { heading: toText(nodes[at]!).trim(), files };
}
