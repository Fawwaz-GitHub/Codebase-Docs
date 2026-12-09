/**
 * Build step: parse kit content (templates + selection.md) into src/content/generated/kit.json.
 * Runs before `dev`, `build` and `typecheck`. Exits non-zero on any drift, so the build fails (ADR-0001).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { KitContentError } from "../src/content/kit/errors";
import { writeKitFiles } from "../src/content/kit/kit-files";
import { KIT_REPO_URL, loadKitContent } from "../src/content/kit/load";
import { checkKitRelease, findSkillRelease, formatBytes, previewSkillRelease, ReleaseLookupError } from "../src/content/kit/release";

const outFile = path.resolve(process.cwd(), "src/content/generated/kit.json");

// KIT_DIR previews an unreleased kit checkout (e.g. a kit branch) without touching the kit/ submodule.
// Never set it in CI or on Vercel: the site must build from the pinned submodule (ADR-0001).
const kitDir = process.env.KIT_DIR ? path.resolve(process.env.KIT_DIR) : undefined;

async function main() {
  try {
    const content = loadKitContent(kitDir);
    if (kitDir) console.warn(`kit content: PREVIEW from ${kitDir} (KIT_DIR), not the kit/ submodule`);
    // spec 010: the README's download step needs the real file, at the pinned version's release (never "latest")
    if (content.install) {
      const preview = process.env.KIT_SKILL_RELEASE;
      content.skillRelease = preview
        ? previewSkillRelease(preview)
        : await findSkillRelease({
            repo: new URL(KIT_REPO_URL).pathname.slice(1),
            tag: `v${content.kit.version}`,
            asset: content.install.asset,
          });
      if (preview) console.warn(`kit content: PREVIEW release from ${preview} (KIT_SKILL_RELEASE), not the GitHub API`);
      console.log(`kit content: ${content.skillRelease.name} ${formatBytes(content.skillRelease.size)} at ${content.skillRelease.tag}`);
    }
    // spec 013: the footer's kit version links to the pinned release; warn (never fail) when the kit has released a newer one
    const releaseCheck = await checkKitRelease({ repo: new URL(KIT_REPO_URL).pathname.slice(1), version: content.kit.version });
    content.kitRelease = releaseCheck.pinned;
    for (const warning of releaseCheck.warnings) console.warn(`kit content: WARNING ${warning}`);
    mkdirSync(path.dirname(outFile), { recursive: true });
    writeFileSync(outFile, `${JSON.stringify(content, null, 2)}\n`);
    // byte copies for the template gallery's Download .md (spec 008); public/kit-files/ is git-ignored
    const copied = writeKitFiles(content, kitDir ?? path.resolve(process.cwd(), "kit"), path.resolve(process.cwd(), "public/kit-files"));
    const rules = content.selection.filesByPhase.reduce((n, p) => n + p.rules.length, 0);
    console.log(
      `kit content: v${content.kit.version} @ ${content.kit.commit.slice(0, 7)} · ` +
        `${content.templates.length} templates · ${content.selection.phases.length} phases · ${rules} file rules → ` +
        `${path.relative(process.cwd(), outFile)} (+ ${copied.length} files in public/kit-files/)`,
    );
  } catch (error) {
    if (error instanceof ReleaseLookupError) {
      console.error(`\nkit content: FAILED (the skill's download)\n  ${error.message}\n`);
      console.error("The kit README links a release asset; the pinned version's release must have it attached.\n");
    } else if (error instanceof KitContentError) {
      console.error(`\nkit content: FAILED (the kit changed shape, or isn't checked out)\n  kit/${error.message}\n`);
      console.error("Fix the parser and schema in src/content/kit/ in the same PR as the submodule bump.\n");
    } else {
      console.error(error);
    }
    process.exit(1);
  }
}

void main();
