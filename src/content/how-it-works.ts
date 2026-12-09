import type { IconName } from "@/components/ui/icons";
import type { KitContent, KitExampleRun } from "./kit/schema";

/*
 * Spec 009, "What the skill does". The tabs, prompts, files written and excerpts come from the kit (the README's
 * Examples table and the example files). The steps and principles are the site's own short wording of SKILL.md:
 * each names the SKILL.md heading or phrase it rests on, and the build fails if that source is gone, so the copy
 * can't drift away from the skill without someone rereading it.
 */

/** A step: plain text where `backticks` mark a file name or code. */
export interface Step {
  text: string;
  /** The SKILL.md heading it sums up, exactly as written there. */
  source: string;
}

export const STEPS: Record<string, Step[]> = {
  "Set up": [
    { text: "Reads the repo, then asks only what the code can't tell it.", source: "Step 1 — Gather context (read before you ask)" },
    { text: "Picks the files for the project's type and phase.", source: "Step 2 — Decide which files" },
    { text: "Writes `PROJECT.md` first, then the rest from the real project, with `TODO:` where a fact is unknown.", source: "Step 3 — Write the files" },
    { text: "Ends with a summary and the files to add at the next phase.", source: "Delivering" },
  ],
  Audit: [
    { text: "Reads the docs and the code side by side.", source: "Auditing existing docs" },
    { text: "Checks what's missing, stale, duplicated, bloated or missing the why.", source: "Auditing existing docs" },
    { text: "Ranks the findings by harm, worst first.", source: "Auditing existing docs" },
    { text: "Writes the report and changes nothing unless asked.", source: "Auditing existing docs" },
  ],
  "Phase upgrade": [
    { text: "Finds the files the new phase adds.", source: "Phase upgrades" },
    { text: "Checks what already exists.", source: "Phase upgrades" },
    { text: "Writes the new ones from the real project and updates what the change makes stale.", source: "Phase upgrades" },
    { text: "Puts blockers it found, like a broken deploy step, at the top of its summary.", source: "Phase upgrades" },
  ],
};

export interface Principle {
  text: string;
  icon: IconName;
  /** The SKILL.md phrase it rests on, exactly as written there. */
  source: string;
}

export const PRINCIPLES: Principle[] = [
  { text: "Reads your repo first", icon: "search", source: "read before you ask" },
  { text: "Asks only what the code can't tell it", icon: "message-circle-question", source: "only what the code can't tell you" },
  { text: "Never invents facts", icon: "shield-check", source: "never invent it" },
  { text: "Keeps agent files short", icon: "scissors", source: "Keep agent-facing files short" },
];

/** Which file each job quotes, from where, and how much (H4). The text itself always comes from the kit. */
export interface ExcerptRule {
  /** One of the run's files written. */
  file: string;
  /** Start at this heading's line (without the #s); null for the top of the file. */
  from: string | null;
  maxLines: number;
}

export const EXCERPTS: Record<string, ExcerptRule> = {
  "Set up": { file: "PROJECT.md", from: null, maxLines: 14 },
  Audit: { file: "audit_report.md", from: "The short version", maxLines: 14 },
  "Phase upgrade": { file: "docs/HANDOVER.md", from: null, maxLines: 14 },
};

export interface Excerpt {
  /** Lines of the file, exactly as written, joined with "\n". */
  text: string;
  /** The file's line number (1-based) the excerpt starts at. */
  startLine: number;
  /** Lines of the file after the excerpt. */
  moreLines: number;
}

/**
 * Whole lines of `body` from the `from` heading (or the top), at most `maxLines`, cut back to the last blank line
 * when the limit falls inside a block (a paragraph, a table, a list). Trailing blank lines are dropped.
 */
export function excerptOf(body: string, rule: Pick<ExcerptRule, "from" | "maxLines">, where: string): Excerpt {
  const lines = body.split("\n");
  let start = 0;
  if (rule.from !== null) {
    start = lines.findIndex((line) => /^#{1,6}\s/.test(line) && line.replace(/^#{1,6}\s+/, "").trim() === rule.from);
    if (start < 0) throw new Error(`${where}: no heading "${rule.from}"`);
  }
  let end = Math.min(lines.length, start + rule.maxLines);
  if (end < lines.length && lines[end].trim() !== "") {
    const lastBlank = lines.slice(start, end).map((l) => l.trim() === "").lastIndexOf(true);
    if (lastBlank > 0) end = start + lastBlank;
  }
  while (end > start + 1 && lines[end - 1].trim() === "") end--;
  const rest = lines.slice(end);
  while (rest.length && rest[rest.length - 1].trim() === "") rest.pop();
  while (rest.length && rest[0].trim() === "") rest.shift();
  return { text: lines.slice(start, end).join("\n"), startLine: start + 1, moreLines: rest.length };
}

export interface HowItWorksJob {
  job: string;
  slug: string;
  /** "Shows" from the kit README, after the job: what the example is. */
  shows: KitExampleRun["shows"];
  folder: string;
  prompt: string;
  steps: Step[];
  excerpt: Excerpt & { path: string; githubUrl: string };
  files: { path: string; githubUrl: string }[];
  treeUrl: string;
}

/**
 * The section's tabs, in the skill's own job order. Fails on a kit without the Examples table's Prompt and Files
 * written columns, a job with no example or no steps here, a step or principle whose SKILL.md source is gone, or an
 * excerpt whose file or heading is gone.
 */
export function howItWorksData(content: KitContent): { jobs: HowItWorksJob[]; principles: Principle[]; skillUrl: string } {
  const runs = content.exampleRuns;
  if (runs === null) {
    throw new Error("how it works: the kit README's Examples table has no Prompt and Files written columns (spec 009, kit release after v0.1.0)");
  }
  const { skill } = content;
  for (const job of Object.keys(STEPS)) {
    if (!skill.jobs.includes(job)) throw new Error(`how it works: steps for "${job}", which isn't one of the skill's jobs (${skill.jobs.join(", ")})`);
  }
  for (const p of PRINCIPLES) {
    if (!skill.text.includes(p.source)) throw new Error(`how it works: the principle "${p.text}" rests on "${p.source}", which SKILL.md no longer says`);
  }
  const jobs = skill.jobs.map((job) => {
    const run = runs.find((r) => r.job === job);
    if (!run) throw new Error(`how it works: no example in the kit README's Examples table shows "${job}"`);
    const steps = STEPS[job];
    if (!steps) throw new Error(`how it works: no steps written for the job "${job}" (new in the kit: stop and ask)`);
    if (steps.length < 3 || steps.length > 5) throw new Error(`how it works: "${job}" needs 3–5 steps, has ${steps.length}`);
    for (const step of steps) {
      if (!skill.headings.includes(step.source)) throw new Error(`how it works: a "${job}" step rests on the heading "${step.source}", which SKILL.md no longer has`);
    }
    const rule = EXCERPTS[job];
    if (!rule) throw new Error(`how it works: no excerpt chosen for "${job}"`);
    const file = run.files.find((f) => f.path === rule.file);
    if (!file) throw new Error(`how it works: the "${job}" excerpt quotes ${rule.file}, which isn't among ${run.folder}'s files written`);
    const excerpt = excerptOf(file.body, rule, `${run.folder}${rule.file}`);
    return {
      job,
      slug: job.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      shows: run.shows,
      folder: run.folder,
      prompt: run.prompt,
      steps,
      excerpt: { ...excerpt, path: `${run.folder}${file.path}`, githubUrl: file.githubUrl },
      files: run.files.map((f) => ({ path: f.path, githubUrl: f.githubUrl })),
      treeUrl: run.treeUrl,
    };
  });
  return { jobs, principles: PRINCIPLES, skillUrl: skill.url };
}
