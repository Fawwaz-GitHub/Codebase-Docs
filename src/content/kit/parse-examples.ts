import { KitContentError } from "./errors";
import type { RootContent, TableCell } from "mdast";
import { parseMarkdown, sectionsAt, tableData, tablesIn } from "./markdown";

export const README_PATH = "README.md";
export const EXAMPLES_HEADING = "Filled examples by template";

export interface ExampleRef {
  /** The template's file name, e.g. "HANDOVER.md". */
  template: string;
  /** The example file, repo-relative, e.g. "examples/sunrise-dental/docs/HANDOVER.md". */
  path: string;
}

/**
 * The kit README's "Filled examples by template" table (spec 008): `| Template | Example file |`, each cell one code span.
 * Returns null when the README has no such section (kit releases before it); anything else misshapen throws.
 */
export function parseExampleRefs(source: string): ExampleRef[] | null {
  const root = parseMarkdown(source);
  const section = [3, 2].flatMap((depth) => sectionsAt(root, depth)).find((s) => s.heading === EXAMPLES_HEADING);
  if (!section) return null;
  const fail = (message: string): never => {
    throw new KitContentError(README_PATH, `"${EXAMPLES_HEADING}": ${message}`);
  };
  const [table] = tablesIn(section.nodes);
  if (!table) fail("no table");
  const { header, rows } = tableData(table);
  if (header.join("|") !== "Template|Example file") fail(`expected the columns "Template | Example file", found "${header.join(" | ")}"`);
  const refs = rows.map((cells, i) => {
    const [template] = codeSpans(cells[0]);
    const [file] = codeSpans(cells[1]);
    if (!template || !file) fail(`row ${i + 1} needs a template and an example file, each in backticks`);
    if (!file!.startsWith("examples/") || file!.includes("..")) fail(`row ${i + 1}: ${file} is not a file under examples/`);
    return { template: template!, path: file! };
  });
  const seen = new Set<string>();
  for (const ref of refs) {
    if (seen.has(ref.template)) fail(`${ref.template} is listed twice`);
    seen.add(ref.template);
  }
  return refs;
}

/** Code spans in a cell, also inside a link (`[`path`](path)`). */
export function codeSpans(cell: TableCell | undefined): string[] {
  const out: string[] = [];
  const walk = (nodes: RootContent[]) => {
    for (const node of nodes) {
      if (node.type === "inlineCode") out.push(node.value);
      else if ("children" in node) walk(node.children as RootContent[]);
    }
  };
  walk((cell?.children ?? []) as RootContent[]);
  return out;
}

/**
 * The README's first paragraph after its h1 (spec 014: /llms.txt), as its own Markdown source, with relative link
 * targets made absolute by `absolute` (the file at the pinned commit). Throws when the README opens with no paragraph.
 */
export function parseReadmeIntro(source: string, absolute: (rel: string) => string): string {
  const root = parseMarkdown(source);
  const h1 = root.children.findIndex((n) => n.type === "heading" && n.depth === 1);
  const para = root.children.slice(h1 + 1).find((n) => n.type !== "html");
  if (!para || para.type !== "paragraph" || para.position?.start.offset == null || para.position.end.offset == null) {
    throw new KitContentError(README_PATH, "expected a paragraph right after the h1 (what the kit is)");
  }
  const text = source.slice(para.position.start.offset, para.position.end.offset).replace(/\s*\n\s*/g, " ");
  return text.replace(/\]\(([^)\s]+)\)/g, (whole, target: string) =>
    /^[a-z][a-z0-9+.-]*:|^#/i.test(target) ? whole : `](${absolute(target.replace(/^\.\//, ""))})`,
  );
}
