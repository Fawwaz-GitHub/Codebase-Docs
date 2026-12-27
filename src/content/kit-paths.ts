import { KitContentError } from "./kit/errors";
import type { KitContent } from "./kit/schema";

/** A file or folder this site names in its own copy, and the kit template it points at. */
export interface KitPathRef {
  /** A file path from selection.md ("docs/GLOSSARY.md"), or a folder ending in "/" ("docs/decisions/"). */
  path: string;
  /** The template's slug ("project-md", "adr"): it must exist in the kit. */
  template: string;
  /** A heading the template must contain, e.g. "Guardrails" in AGENTS.md. */
  heading?: string;
}

const SELECTION = "skills/codebase-docs/references/selection.md";
const TEMPLATES = "skills/codebase-docs/templates/";

/**
 * Build-time check for file names the site's own copy names (spec 004): each path must be one
 * selection.md places (a folder: some file under it), each template must exist, and a named heading
 * must be in that template. Throws KitContentError, so a renamed file fails `pnpm build`.
 */
/** True when selection.md places this file (or, for a folder ending in "/", some file under it). */
export function kitPlaces(content: KitContent, path: string): boolean {
  const files = content.selection.filesByPhase.flatMap((p) => p.rules.flatMap((r) => r.files));
  return path.endsWith("/") ? files.some((f) => f.startsWith(path)) : files.includes(path);
}

export function assertKitPaths(content: KitContent, refs: readonly KitPathRef[], where: string): void {
  for (const ref of refs) {
    if (!kitPlaces(content, ref.path)) throw new KitContentError(SELECTION, `${where} names ${ref.path}, but selection.md doesn't place a file there`);
    const template = content.templates.find((t) => t.slug === ref.template);
    if (!template) throw new KitContentError(TEMPLATES, `${where} links ${ref.path} to template "${ref.template}", which the kit doesn't have`);
    if (ref.heading) {
      const heading = new RegExp(`^#{1,6}\\s+${ref.heading}\\b`, "m");
      if (!heading.test(template.body)) {
        throw new KitContentError(`${TEMPLATES}${template.fileName}`, `${where} names its "${ref.heading}" section, which is no longer a heading there`);
      }
    }
  }
}
