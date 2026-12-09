import { templateHref } from "./template-href";
import type { KitContent, Template } from "./kit/schema";

export interface TemplateLink {
  slug: string;
  fileName: string;
  /** In-page anchor of this template in the gallery (contract with the TemplateGallery section). */
  href: string;
  /** One grey line, ≤ 30 characters (taste nav-mega), from the kit: its length. */
  meta: string;
}

export interface TemplateGroup {
  label: string;
  links: TemplateLink[];
}

/** Template → the path the kit's selection.md gives it, so groups come from the kit, not from this repo. */
function pathFor(template: Template, files: string[]): string | null {
  const byName = files.find((f) => f.split("/").pop() === template.fileName);
  if (byName) return byName;
  // The two templates without a fixed file name live in folders: specs and decisions (ADRs).
  if (template.slug === "spec") return files.find((f) => f.includes("/specs/")) ?? null;
  if (template.slug === "adr") return files.find((f) => f.includes("/decisions/")) ?? null;
  return null;
}

/** Groups for the header's Templates menu: repo root, docs/, and the spec/decision folders. */
export function templateNavGroups(content: KitContent): TemplateGroup[] {
  const files = content.selection.filesByPhase.flatMap((p) => p.rules.flatMap((r) => r.files));
  const groups: Record<"root" | "docs" | "folders", TemplateLink[]> = { root: [], docs: [], folders: [] };
  for (const t of content.templates) {
    const path = pathFor(t, files) ?? t.fileName;
    const link: TemplateLink = {
      slug: t.slug,
      fileName: t.fileName,
      href: templateHref(t.fileName),
      meta: `${t.lineCount} lines`,
    };
    if (!path.includes("/")) groups.root.push(link);
    else if (/^docs\/[^/]+\.md$/.test(path)) groups.docs.push(link);
    else groups.folders.push(link);
  }
  return [
    { label: "Repo root", links: groups.root },
    { label: "docs/", links: groups.docs },
    { label: "Specs and decisions", links: groups.folders },
  ].filter((g) => g.links.length > 0);
}
