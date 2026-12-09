import { KitContentError } from "./kit/errors";
import type { KitContent } from "./kit/schema";

/*
 * Spec 011, #tools: which tool reads which file. These claims are about other people's tools, not the kit, so each has
 * its source here; the maintainer checks every one before launch and sets `verified` to the date (never set it without
 * reading the source). The build lists the ones still unverified. Each `path` must also be a file the kit's file guide
 * says must point to AGENTS.md, so the site can't name one the kit dropped.
 */

export interface ToolClaim {
  /** The tool's own file, as the kit's file guide writes it. */
  path: string;
  /** The tool, in text (no logos: spec 011). */
  tool: string;
  /** What the source must say. */
  claim: string;
  /** The tool's own documentation. */
  source: string;
  /** false until a person has read the source; then the date they did, e.g. "2027-01-10". */
  verified: false | string;
}

export const TOOL_FILES: readonly ToolClaim[] = [
  {
    path: "CLAUDE.md",
    tool: "Claude Code",
    claim: "Claude Code reads CLAUDE.md from the project at the start of a session.",
    source: "https://code.claude.com/docs/en/memory",
    verified: false,
  },
  {
    path: ".cursor/rules/",
    tool: "Cursor",
    claim: "Cursor reads project rules from .cursor/rules/.",
    // TODO: verify (this session's network couldn't reach docs.cursor.com)
    source: "https://docs.cursor.com/context/rules",
    verified: false,
  },
  {
    path: ".github/copilot-instructions.md",
    tool: "GitHub Copilot",
    claim: "GitHub Copilot reads repository custom instructions from .github/copilot-instructions.md.",
    // TODO: verify (this session's network couldn't reach docs.github.com)
    source: "https://docs.github.com/en/copilot/customizing-copilot/adding-repository-custom-instructions-for-github-copilot",
    verified: false,
  },
  {
    path: "GEMINI.md",
    tool: "Gemini CLI",
    claim: "Gemini CLI reads GEMINI.md context files from the project.",
    // TODO: verify (github.com answered 403 to this session)
    source: "https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-md.md",
    verified: false,
  },
];

/** The one file the others point to; a kit template. */
export const SOURCE_OF_TRUTH = "AGENTS.md";

/** "Which tools read AGENTS.md?" (spec 011, T7): the open standard's own site. */
export const AGENTS_MD_URL = "https://agents.md";

export interface ToolsData {
  centre: string;
  spokes: { path: string; tool: string; source: string }[];
  /** "points to AGENTS.md": the kit's rule, linked at the pinned commit. */
  pointsTo: string;
  /** The file guide's section that says it, at the pinned commit. */
  ruleUrl: string;
  /** The diagram's accessible sentence. */
  alt: string;
  agentsMdUrl: string;
}

export function toolsData(content: KitContent, claims: readonly ToolClaim[] = TOOL_FILES): ToolsData {
  const { pointers, url, entries } = content.fileGuide;
  const FILE_GUIDE = "skills/codebase-docs/references/file-guide.md";
  for (const c of claims) {
    if (!pointers.files.includes(c.path)) {
      throw new KitContentError(FILE_GUIDE, `the tools section (#tools) names ${c.path}, which "${pointers.heading}" no longer lists`);
    }
    if (!/^https:\/\/[^\s]+$/.test(c.source)) throw new Error(`tools: the source for ${c.path} must be an https URL, got "${c.source}"`);
    if (c.verified !== false && !/^\d{4}-\d{2}-\d{2}$/.test(c.verified)) throw new Error(`tools: verified for ${c.path} must be false or a date`);
  }
  if (!content.templates.some((t) => t.fileName === SOURCE_OF_TRUTH)) {
    throw new KitContentError("skills/codebase-docs/templates/", `the tools section puts ${SOURCE_OF_TRUTH} in the centre, which the kit has no template for`);
  }
  const entry = entries.find((e) => e.heading === pointers.heading);
  if (!entry) throw new KitContentError(FILE_GUIDE, `no file guide entry is headed "${pointers.heading}"`);
  const anchor = entry.anchor;
  const pointsTo = `points to ${SOURCE_OF_TRUTH}`;
  return {
    centre: SOURCE_OF_TRUTH,
    spokes: claims.map(({ path, tool, source }) => ({ path, tool, source })),
    pointsTo,
    ruleUrl: `${url}#${anchor}`,
    alt: `${SOURCE_OF_TRUTH} in the centre, and each tool's own file pointing to it: ${claims.map((c) => `${c.path} (${c.tool})`).join(", ")}.`,
    agentsMdUrl: AGENTS_MD_URL,
  };
}

/** The claims nobody has checked yet, for the build's warning (spec 011, T6). */
export function unverifiedClaims(claims: readonly ToolClaim[] = TOOL_FILES): string[] {
  return claims.filter((c) => c.verified === false).map((c) => `${c.path} (${c.tool}): ${c.source}`);
}
