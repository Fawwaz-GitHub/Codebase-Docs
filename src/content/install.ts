import { FIRST_MINUTES_HEADING } from "./kit/parse-install";
import { formatBytes } from "./kit/release";
import type { Inline, KitContent, KitInstall } from "./kit/schema";
import { templateHref } from "./template-href";

/*
 * Spec 010, #install. Every word, command and file name here is the kit's (README install sections, the CLAUDE.md
 * template) or the release's (version, size, download URL); the section only adds its labels. Fails loudly if a
 * piece it names is gone, never shows an empty or stale step.
 */

/** The template that shows how a tool's own file points to AGENTS.md (I5); the README names it in "Not using Claude?". */
export const POINTER_TEMPLATE = "CLAUDE.md";

export interface InstallData {
  /** The README's download steps; step 1 gets the download button, steps 2 and 3 their code blocks. */
  steps: KitInstall["steps"];
  plugin: KitInstall["plugin"];
  claudeApp: Inline;
  otherTools: Inline;
  /** The templates "Not using Claude?" names, in order, each with its gallery link (I5). */
  otherToolsTemplates: { file: string; href: string }[];
  /** The pointer template exactly, shown with a copy button. */
  pointer: { file: string; body: string };
  /** The README's heading over the list, "Your first 5 minutes". */
  firstMinutesTitle: string;
  firstMinutes: { file: string; href: string; text: Inline }[];
  download: { name: string; url: string; tag: string; size: string };
}

export function installData(content: KitContent): InstallData {
  const { install, skillRelease } = content;
  if (install === null) {
    throw new Error("install: the kit README has no download option yet (spec 010, kit release after v0.1.0)");
  }
  if (skillRelease === null || skillRelease.name !== install.asset) {
    throw new Error(`install: no release asset ${install.asset} was looked up (run pnpm content)`);
  }
  const templates = new Set(content.templates.map((t) => t.fileName));
  const named = [...new Set(install.otherTools.filter((r) => r.kind === "code" && templates.has(r.value)).map((r) => r.value))];
  if (!named.includes(POINTER_TEMPLATE)) {
    throw new Error(`install: "Not using Claude?" no longer names the ${POINTER_TEMPLATE} template, which the section shows as the pointer`);
  }
  const pointer = content.templates.find((t) => t.fileName === POINTER_TEMPLATE)!;
  return {
    steps: install.steps,
    plugin: install.plugin,
    claudeApp: install.claudeApp,
    otherTools: install.otherTools,
    // the pointer template has its own code block, so its badge would be the same thing twice
    otherToolsTemplates: named.filter((f) => f !== POINTER_TEMPLATE).map((file) => ({ file, href: templateHref(file) })),
    pointer: { file: POINTER_TEMPLATE, body: pointer.body },
    firstMinutesTitle: FIRST_MINUTES_HEADING,
    firstMinutes: install.firstMinutes.map((m) => ({ ...m, href: templateHref(m.file) })),
    download: {
      name: skillRelease.name,
      url: skillRelease.url,
      tag: skillRelease.tag,
      size: formatBytes(skillRelease.size),
    },
  };
}
