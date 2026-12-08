import { KitContentError } from "./errors";
import { parseMarkdown, toText } from "./markdown";
import type { Template } from "./schema";

export const TEMPLATES_DIR = "skills/codebase-docs/templates";

/** "AGENTS.md" → "agents-md" · "adr.md" → "adr". */
export function templateSlug(fileName: string): string {
  const base = /^[A-Z0-9_]+\.md$/.test(fileName) ? fileName : fileName.replace(/\.md$/, "");
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Parse one template file. The body is kept verbatim; only the title is read from it. */
export function parseTemplate(fileName: string, body: string, githubUrl: string): Template {
  const file = `${TEMPLATES_DIR}/${fileName}`;
  if (body.trim() === "") throw new KitContentError(file, "template is empty");
  // YAML front matter (DESIGN.md has it) would otherwise parse as a rule + setext heading.
  const markdown = body.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  const headings = parseMarkdown(markdown).children.filter((n) => n.type === "heading");
  const heading = headings.find((n) => n.depth === 1) ?? headings[0];
  if (!heading) throw new KitContentError(file, "template has no heading");
  const title = toText(heading).trim();
  if (!title) throw new KitContentError(file, "template heading is empty");
  return {
    slug: templateSlug(fileName),
    fileName,
    title,
    body,
    lineCount: body.replace(/\n$/, "").split("\n").length,
    githubUrl,
  };
}
