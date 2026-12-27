import type { PhrasingContent, RootContent, TableCell } from "mdast";
import { KitContentError } from "./errors";
import { parseMarkdown, sectionsAt, tableData, tablesIn, toInline, toText } from "./markdown";
import { codeSpans, README_PATH } from "./parse-examples";
import { SKILL_PATH } from "./parse-skill";
import type { Inline } from "./schema";

export const RUNS_HEADING = "Examples";
const COLUMNS = "Example|Shows|Prompt|Files written";

export interface ExampleRunRef {
  /** The skill's job, from the bold start of "Shows", e.g. "Set up". */
  job: string;
  /** The example's folder, repo-relative with a trailing slash, e.g. "examples/fitzone-booking/". */
  folder: string;
  /** "Shows" after the job and its colon. */
  shows: Inline;
  /** The one-line request that starts the job. */
  prompt: string;
  /** Files the skill created in that run, relative to the folder. */
  files: string[];
}

/**
 * The kit README's Examples table (spec 009). Returns null while it has only "Example | Shows" (kit releases before
 * the Prompt and Files written columns); any other shape throws.
 */
export function parseExampleRuns(source: string): ExampleRunRef[] | null {
  const section = sectionsAt(parseMarkdown(source), 2).find((s) => s.heading === RUNS_HEADING);
  const fail = (message: string): never => {
    throw new KitContentError(README_PATH, `"${RUNS_HEADING}": ${message}`);
  };
  if (!section) fail("section not found");
  const [table] = tablesIn(section!.nodes);
  if (!table) fail("no table");
  const { header, rows } = tableData(table!);
  if (header.join("|") === "Example|Shows") return null;
  if (header.join("|") !== COLUMNS) fail(`expected the columns "${COLUMNS.split("|").join(" | ")}", found "${header.join(" | ")}"`);
  return rows.map((cells, i) => {
    const row = `row ${i + 1}`;
    const [folder] = codeSpans(cells[0]);
    if (!folder || !/^examples\/[A-Za-z0-9._-]+\/$/.test(folder)) fail(`${row}: the example must be a folder under examples/, in backticks, ending in /`);
    const shows = (cells[1]?.children ?? []) as PhrasingContent[];
    const [first, ...rest] = shows;
    if (first?.type !== "strong") fail(`${row}: "Shows" must start with the job in bold, e.g. **Set up**`);
    const job = toText(first as RootContent).trim();
    const after = toInline(rest);
    if (after[0]?.kind === "text") after[0] = { ...after[0], value: after[0].value.replace(/^:\s*/, "") };
    const prompt = toText(cells[2] as TableCell).trim();
    if (!prompt) fail(`${row}: no prompt`);
    const files = codeSpans(cells[3]);
    if (files.length === 0) fail(`${row}: no files written (each in backticks)`);
    for (const file of files) {
      if (file.startsWith("/") || file.split("/").includes("..")) fail(`${row}: ${file} must be a path inside the example's folder`);
    }
    return { job, folder: folder!, shows: after.filter((r) => r.value !== ""), prompt, files };
  });
}

/**
 * The skill's jobs from SKILL.md's "## Three jobs" list ("1. **Set up** — …"), in order.
 */
export function parseSkillJobs(source: string): string[] {
  const section = sectionsAt(parseMarkdown(source), 2).find((s) => /jobs$/i.test(s.heading));
  const list = section?.nodes.find((n) => n.type === "list");
  if (!section || !list || list.type !== "list") throw new KitContentError(SKILL_PATH, 'no "## … jobs" section with a list');
  const jobs = list.children.map((item) => {
    const para = item.children[0];
    const strong = para?.type === "paragraph" ? para.children.find((c) => c.type === "strong") : undefined;
    if (!strong) throw new KitContentError(SKILL_PATH, `"${section.heading}": every item must start with the job in bold`);
    return toText(strong).trim();
  });
  return jobs;
}

/** Every heading of SKILL.md (any depth), as text. */
export function parseHeadings(source: string): string[] {
  return parseMarkdown(source)
    .children.filter((n) => n.type === "heading")
    .map((n) => toText(n).trim());
}
