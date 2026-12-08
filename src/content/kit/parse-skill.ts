import { KitContentError } from "./errors";
import { parseMarkdown, toText } from "./markdown";

export const SKILL_PATH = "skills/codebase-docs/SKILL.md";
export const LICENSE_PATH = "LICENSE";

/** "Step 1 — Gather context (read before you ask)" → "Gather context". */
const STEP = /^Step (\d+) — (.+?)(?:\s*\(.*\))?$/;

/**
 * The skill's steps, from its "## Step N — Name" headings (spec 003: the hero's small card).
 * Fails when there are none, or they are not numbered 1, 2, 3… in order.
 */
export function parseSkillSteps(source: string): string[] {
  const tree = parseMarkdown(source);
  const steps: { n: number; name: string }[] = [];
  for (const node of tree.children) {
    if (node.type !== "heading" || node.depth !== 2) continue;
    const match = STEP.exec(toText(node).trim());
    if (match) steps.push({ n: Number(match[1]), name: match[2].trim() });
  }
  if (steps.length === 0) throw new KitContentError(SKILL_PATH, 'no "## Step N — Name" headings found');
  steps.forEach((s, i) => {
    if (s.n !== i + 1) throw new KitContentError(SKILL_PATH, `steps are not numbered 1…${steps.length} in order (found Step ${s.n} at position ${i + 1})`);
  });
  return steps.map((s) => s.name);
}

/** The kit's license name from the first line of LICENSE, e.g. "MIT License" → "MIT". */
export function parseLicense(source: string): string {
  const first = source.trimStart().split("\n")[0]?.trim() ?? "";
  const match = /^(.+?) License$/.exec(first);
  if (!match) throw new KitContentError(LICENSE_PATH, `first line "${first}" doesn't name a license ("<Name> License")`);
  return match[1];
}
