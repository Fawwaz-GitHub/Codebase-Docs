import { KitContentError } from "./kit/errors";
import type { KitContent } from "./kit/schema";

/**
 * The hero's file tree (spec 003). The comments are this site's own one-liners (checked against the
 * kit's references/file-guide.md); the paths are kit facts, checked below against the kit's templates
 * and selection.md, so a renamed or removed file fails the build instead of showing a stale tree.
 */
/** The hero's h1 (spec 003), shared with the share image (spec 014, L4) so the two never differ. */
export const HERO_HEADLINE = "Your AI agent starts every session knowing nothing.";

const TREE = [
  { path: "PROJECT.md", comment: "why it exists, and what's out of scope" },
  { path: "README.md", comment: "from git clone to running" },
  { path: "AGENTS.md", comment: "the rules every agent reads" },
  { path: "CLAUDE.md", comment: "points Claude to AGENTS.md" },
  { path: "DESIGN.md", comment: "your brand, so the UI isn't generic" },
  { path: "docs/ARCHITECTURE.md", comment: "where a change belongs" },
] as const;

export interface HeroFile {
  /** Path in the repo, e.g. "docs/ARCHITECTURE.md". */
  path: string;
  /** Folder part ("docs/") or "" at the root. */
  folder: string;
  /** File name, e.g. "ARCHITECTURE.md". */
  name: string;
  comment: string;
}

export function heroTree(content: KitContent): HeroFile[] {
  const templateNames = new Set(content.templates.map((t) => t.fileName));
  const selectionPaths = new Set(content.selection.filesByPhase.flatMap((p) => p.rules.flatMap((r) => r.files)));
  return TREE.map(({ path, comment }) => {
    const slash = path.lastIndexOf("/");
    const name = path.slice(slash + 1);
    if (!templateNames.has(name)) {
      throw new KitContentError("skills/codebase-docs/templates/", `the hero's file tree shows ${name}, but the kit has no such template`);
    }
    if (!selectionPaths.has(path)) {
      throw new KitContentError("skills/codebase-docs/references/selection.md", `the hero's file tree shows ${path}, but selection.md doesn't place a file there`);
    }
    return { path, folder: path.slice(0, slash + 1), name, comment };
  });
}
