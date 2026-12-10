import { KitContentError } from "./kit/errors";
import { templateHref } from "./template-href";
import { exampleViewHref, kitFileHref, templateViewHref } from "./kit/kit-files";
import { TEMPLATES_DIR } from "./kit/parse-template";
import type { Inline, KitContent, Template } from "./kit/schema";

/*
 * The template gallery's data (spec 008). Every template in the kit's templates/ folder, in the order selection.md
 * places them, with that row's phase, Why and path, and the filled example the kit README names. Nothing here
 * lists a template by name: a new template in the kit appears with no site change.
 */

const SELECTION = "skills/codebase-docs/references/selection.md";

export { templateHref };

export interface GalleryFile {
  /** Kit path, e.g. "skills/codebase-docs/templates/AGENTS.md" or "examples/sunrise-dental/docs/HANDOVER.md". */
  kitPath: string;
  /** The file exactly as in the kit: what Copy writes and the Markdown view shows. */
  body: string;
  lineCount: number;
  githubUrl: string;
  /** The byte copy for Download .md (public/kit-files). */
  download: string;
  /** The name the download is saved as. */
  downloadName: string;
}

export interface GalleryEntry {
  slug: string;
  fileName: string;
  /** The viewer's element id and its hash: "templates/AGENTS.md". */
  id: string;
  href: string;
  phase: string;
  /** The selection.md row's Why. */
  why: Inline;
  /** Where the file goes, as selection.md writes it, e.g. "docs/decisions/NNNN-title.md". */
  path: string;
  /** The template; its prebuilt views are at `views` (only the first template is in the page itself). */
  template: GalleryFile & { views: string };
  /** The filled example; its views are fetched from `views` when shown (the page carries only the templates). */
  example: (GalleryFile & { folder: string; relPath: string; views: string }) | null;
}

const lines = (body: string) => body.split("\n").length - (body.endsWith("\n") ? 1 : 0);

/** Which selection.md file a template is for: the same file name, or the folder of the two templates without one. */
function rowMatches(template: Template, file: string): boolean {
  if (file.replace(/\/$/, "").split("/").pop() === template.fileName) return true;
  if (template.slug === "spec") return file.includes("/specs/");
  if (template.slug === "adr") return file.includes("/decisions/");
  return false;
}

export interface PlacedTemplate {
  template: Template;
  phase: number;
  phaseName: string;
  /** null while the kit's selection.md has no Why column (v0.1.0); the gallery requires it, /llms.txt doesn't. */
  why: Inline | null;
  path: string;
}

/**
 * Every template with the selection.md row that places it (its phase, Why and path), in selection.md's order. Used by
 * the gallery and by /llms.txt (spec 014); needs no filled examples. Throws on a template no row places.
 */
export function placedTemplates(content: KitContent): PlacedTemplate[] {
  const placed: { template: Template; phase: number; why: Inline | null; path: string; order: number }[] = [];
  let order = 0;
  for (const block of content.selection.filesByPhase) {
    for (const rule of block.rules) {
      order += 1;
      for (const template of content.templates) {
        if (placed.some((p) => p.template === template)) continue;
        const file = rule.files.find((f) => rowMatches(template, f));
        if (file) placed.push({ template, phase: block.phase, why: rule.why, path: file, order });
      }
    }
  }
  for (const template of content.templates) {
    if (!placed.some((p) => p.template === template)) {
      throw new KitContentError(SELECTION, `no row places the template ${template.fileName}: add one, so the gallery can say when it's needed`);
    }
  }
  return placed
    .sort((a, b) => a.order - b.order)
    .map(({ template, phase, why, path }) => {
      const phaseName = content.selection.phases.find((p) => p.number === phase)?.name;
      if (!phaseName) throw new KitContentError(SELECTION, `phase ${phase} has no name in the Phases table`);
      return { template, phase, phaseName, why, path };
    });
}

export function galleryData(content: KitContent): GalleryEntry[] {
  if (content.examples === null) {
    throw new KitContentError("README.md", 'the gallery needs the kit README\'s "Filled examples by template" table (spec 008)');
  }
  const examples = content.examples;
  return placedTemplates(content).map(({ template, phaseName, why, path }) => {
      if (!why) throw new KitContentError(SELECTION, `the row for ${path} has no Why, which the gallery shows`);
      if (!/^[A-Za-z0-9._-]+$/.test(template.fileName)) {
        throw new KitContentError(`${TEMPLATES_DIR}/${template.fileName}`, "the gallery needs a plain file name (letters, digits, . _ -) for its link");
      }
      const kitPath = `${TEMPLATES_DIR}/${template.fileName}`;
      const ex = examples.find((e) => e.template === template.fileName);
      return {
        slug: template.slug,
        fileName: template.fileName,
        id: `templates/${template.fileName}`,
        href: templateHref(template.fileName),
        phase: phaseName,
        why,
        path,
        template: {
          kitPath,
          body: template.body,
          lineCount: lines(template.body),
          githubUrl: template.githubUrl,
          download: kitFileHref(kitPath),
          downloadName: template.fileName,
          views: templateViewHref(template.fileName),
        },
        example: ex
          ? {
              kitPath: ex.path,
              body: ex.body,
              lineCount: lines(ex.body),
              githubUrl: ex.githubUrl,
              download: kitFileHref(ex.path),
              downloadName: ex.path.split("/").pop()!,
              folder: ex.path.split("/")[1],
              relPath: ex.path.split("/").slice(2).join("/"),
              views: exampleViewHref(template.fileName),
            }
          : null,
      };
    });
}
