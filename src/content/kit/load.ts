import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { KitContentError } from "./errors";
import { FILE_GUIDE_PATH, GUIDE_PATH, parseFileGuideHeadings, parseFileGuidePointers, parseGuideLayers } from "./parse-guide";
import { parseExampleRefs, parseReadmeIntro, README_PATH } from "./parse-examples";
import { parseInstall } from "./parse-install";
import { parseExampleRuns, parseHeadings, parseSkillJobs } from "./parse-runs";
import { parseSelection, SELECTION_PATH } from "./parse-selection";
import { LICENSE_PATH, parseLicense, parseSkillSteps, SKILL_PATH } from "./parse-skill";
import { parseTemplate, TEMPLATES_DIR } from "./parse-template";
import { KitContentSchema, type KitContent } from "./schema";

export const KIT_REPO_URL = "https://github.com/Fawwaz-GitHub/codebase-docs-kit";
const PLUGIN_PATH = ".claude-plugin/plugin.json";
/** The worked examples' folder (spec 013: the footer's Examples link); must exist, or the build fails. */
export const EXAMPLES_DIR = "examples";

/** The kit's prose docs the site's copy may cite (spec 012); each must exist, or the build fails. */
export const KIT_DOCS = [
  "README.md",
  "PROJECT.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "LICENSE",
  "skills/codebase-docs/SKILL.md",
  "guide/AI_ERA_CODEBASE_DOCS_GUIDE.md",
  "skills/codebase-docs/references/file-guide.md",
] as const;

/**
 * Read and validate everything the site shows from the kit checkout (default: ./kit, the git submodule).
 * Build-time only (Node). Throws KitContentError on anything missing or misshapen.
 */
export function loadKitContent(kitDir = path.resolve(process.cwd(), "kit")): KitContent {
  if (!existsSync(path.join(kitDir, TEMPLATES_DIR))) {
    throw new KitContentError(
      TEMPLATES_DIR,
      `not found in ${kitDir}. The kit submodule isn't checked out: run \`git submodule update --init\`.`,
    );
  }
  const read = (rel: string) => {
    const abs = path.join(kitDir, rel);
    if (!existsSync(abs)) throw new KitContentError(rel, "file not found in the kit");
    return readFileSync(abs, "utf8");
  };

  const commit = kitCommit(kitDir);
  const blob = (rel: string) => `${KIT_REPO_URL}/blob/${commit}/${rel}`;

  let version: unknown;
  let description: unknown;
  try {
    ({ version, description } = JSON.parse(read(PLUGIN_PATH)));
  } catch (error) {
    if (error instanceof KitContentError) throw error;
    throw new KitContentError(PLUGIN_PATH, `not valid JSON (${(error as Error).message})`);
  }

  const templateFiles = readdirSync(path.join(kitDir, TEMPLATES_DIR))
    .filter((name) => name.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));
  if (templateFiles.length === 0) throw new KitContentError(TEMPLATES_DIR, "no .md templates found");
  const templates = templateFiles.map((name) =>
    parseTemplate(name, read(`${TEMPLATES_DIR}/${name}`), blob(`${TEMPLATES_DIR}/${name}`)),
  );

  const refs = parseExampleRefs(read(README_PATH));
  const examples = refs?.map((ref) => {
    if (!templateFiles.includes(ref.template)) {
      throw new KitContentError(README_PATH, `the examples table names ${ref.template}, which isn't in ${TEMPLATES_DIR}/`);
    }
    const body = read(ref.path);
    if (body === read(`${TEMPLATES_DIR}/${ref.template}`)) {
      throw new KitContentError(ref.path, `is the ${ref.template} template unchanged, not a filled example`);
    }
    return { template: ref.template, path: ref.path, body, githubUrl: blob(ref.path) };
  }) ?? null;

  const skillText = read(SKILL_PATH);
  const skill = { url: blob(SKILL_PATH), jobs: parseSkillJobs(skillText), headings: parseHeadings(skillText), text: skillText };
  const exampleRuns =
    parseExampleRuns(read(README_PATH))?.map((run) => {
      if (!skill.jobs.includes(run.job)) {
        throw new KitContentError(README_PATH, `the Examples table names the job "${run.job}", which isn't one of the skill's (${skill.jobs.join(", ")})`);
      }
      if (!existsSync(path.join(kitDir, run.folder))) throw new KitContentError(README_PATH, `the Examples table names ${run.folder}, which isn't in the kit`);
      return {
        ...run,
        treeUrl: `${KIT_REPO_URL}/tree/${commit}/${run.folder.replace(/\/$/, "")}`,
        files: run.files.map((file) => ({ path: file, body: read(run.folder + file), githubUrl: blob(run.folder + file) })),
      };
    }) ?? null;

  const install = parseInstall(read(README_PATH));
  for (const item of install?.firstMinutes ?? []) {
    if (!templateFiles.includes(item.file)) {
      throw new KitContentError(README_PATH, `"Your first 5 minutes" names ${item.file}, which isn't in ${TEMPLATES_DIR}/`);
    }
  }

  const content = {
    kit: { version, description, commit, repoUrl: KIT_REPO_URL, license: parseLicense(read(LICENSE_PATH)) },
    readmeIntro: parseReadmeIntro(read(README_PATH), (rel) => blob(rel)),
    skillSteps: parseSkillSteps(skillText),
    skill,
    templates,
    examples,
    exampleRuns,
    install,
    skillRelease: null,
    kitRelease: null,
    selection: parseSelection(read(SELECTION_PATH)),
    fileGuide: { url: blob(FILE_GUIDE_PATH), entries: parseFileGuideHeadings(read(FILE_GUIDE_PATH)), pointers: parseFileGuidePointers(read(FILE_GUIDE_PATH)) },
    docs: KIT_DOCS.map((p) => {
      const text = read(p);
      return { path: p, url: blob(p), headings: p.endsWith(".md") ? parseHeadings(text) : [] };
    }),
    folders: (() => {
      const tree = (rel: string) => {
        if (!existsSync(path.join(kitDir, rel))) throw new KitContentError(rel, "folder not found in the kit");
        return `${KIT_REPO_URL}/tree/${commit}/${rel}`;
      };
      const templates = tree(TEMPLATES_DIR);
      const examplesUrl = tree(EXAMPLES_DIR);
      const examples = readdirSync(path.join(kitDir, EXAMPLES_DIR), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort();
      if (examples.length === 0) throw new KitContentError(EXAMPLES_DIR, "has no example folders");
      return {
        templates,
        examples: examplesUrl,
        examplesList: examples.map((name) => ({ name, url: tree(`${EXAMPLES_DIR}/${name}`) })),
      };
    })(),
    layers: (() => {
      const { anchor, layers } = parseGuideLayers(read(GUIDE_PATH));
      return { url: `${blob(GUIDE_PATH)}#${anchor}`, items: layers };
    })(),
  };

  const result = KitContentSchema.safeParse(content);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`).join("\n");
    throw new KitContentError("(parsed kit content)", `doesn't match the schema:\n${issues}`);
  }
  return result.data;
}

/** The exact commit the kit checkout is at, so GitHub links point at the same files the site shows. */
function kitCommit(kitDir: string): string {
  try {
    return execFileSync("git", ["-C", kitDir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    throw new KitContentError(".", `can't read the kit's git commit in ${kitDir}; is it a git submodule checkout?`);
  }
}
