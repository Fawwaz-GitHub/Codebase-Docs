/**
 * Build step: parse kit content (templates + selection.md) into src/content/generated/kit.json.
 * Runs before `dev`, `build` and `typecheck`. Exits non-zero on any drift, so the build fails (ADR-0001).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { KitContentError } from "../src/content/kit/errors";
import { loadKitContent } from "../src/content/kit/load";

const outFile = path.resolve(process.cwd(), "src/content/generated/kit.json");

try {
  const content = loadKitContent();
  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, `${JSON.stringify(content, null, 2)}\n`);
  const rules = content.selection.filesByPhase.reduce((n, p) => n + p.rules.length, 0);
  console.log(
    `kit content: v${content.kit.version} @ ${content.kit.commit.slice(0, 7)} · ` +
      `${content.templates.length} templates · ${content.selection.phases.length} phases · ${rules} file rules → ` +
      path.relative(process.cwd(), outFile),
  );
} catch (error) {
  if (error instanceof KitContentError) {
    console.error(`\nkit content: FAILED (the kit changed shape, or isn't checked out)\n  kit/${error.message}\n`);
    console.error("Fix the parser and schema in src/content/kit/ in the same PR as the submodule bump.\n");
  } else {
    console.error(error);
  }
  process.exit(1);
}
