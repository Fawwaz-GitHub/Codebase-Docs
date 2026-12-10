import { placedTemplates } from "./gallery";
import { GUIDE_PATH, FILE_GUIDE_PATH } from "./kit/parse-guide";
import { SKILL_PATH } from "./kit/parse-skill";
import type { KitContent } from "./kit/schema";
import { markdown } from "./picker";

/*
 * Spec 014, L6: /llms.txt in the llmstxt.org shape. Every line is built from kitContent at the pinned commit (the
 * kit's own words, links to its own files); nothing about the kit is typed here.
 */
export function llmsTxt(content: KitContent, siteOrigin: string): string {
  const { kit, docs, folders, readmeIntro } = content;
  const doc = (p: string) => {
    const found = docs.find((d) => d.path === p);
    if (!found) throw new Error(`/llms.txt (spec 014): ${p} isn't in the kit's docs list (KIT_DOCS)`);
    return found;
  };
  const guide = doc(GUIDE_PATH);
  const guideTitle = guide.headings[0];
  if (!guideTitle) throw new Error("/llms.txt (spec 014): the guide has no title heading");
  const templates = placedTemplates(content);
  const lines = [
    "# codebase-docs-kit",
    "",
    `> ${kit.description}`,
    "",
    readmeIntro,
    "",
    `Version v${kit.version}, ${kit.license} license. Website: ${siteOrigin}/`,
    "",
    "## Guide",
    "",
    `- [${guideTitle}](${guide.url})`,
    "",
    "## Templates",
    "",
    ...templates.map((t) => `- [${t.template.fileName}](${t.template.githubUrl})${t.why ? `: ${markdown(t.why)}` : ""}`),
    "",
    "## Examples",
    "",
    ...folders.examplesList.map((e) => `- [${e.name}](${e.url})`),
    "",
    "## Optional",
    "",
    `- [Repository](${kit.repoUrl})`,
    `- [${SKILL_PATH}](${doc(SKILL_PATH).url})`,
    `- [${FILE_GUIDE_PATH}](${doc(FILE_GUIDE_PATH).url})`,
    "",
  ];
  return lines.join("\n");
}
