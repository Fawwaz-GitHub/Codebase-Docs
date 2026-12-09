import type { Code, List, Paragraph, PhrasingContent, RootContent } from "mdast";
import { KitContentError } from "./errors";
import { parseMarkdown, sectionsAt, toInline, toText, type Section } from "./markdown";
import { README_PATH } from "./parse-examples";
import type { Inline } from "./schema";

export const QUICKSTART_HEADING = "Quickstart (Claude Code)";
export const CLAUDE_APP_HEADING = "Claude app";
export const OTHER_TOOLS_HEADING = "Not using Claude?";
export const FIRST_MINUTES_HEADING = "Your first 5 minutes";

export interface InstallCode {
  /** The fence's language, e.g. "bash", "text"; null when the fence names none. */
  lang: string | null;
  /** The fence's content exactly. */
  value: string;
}

export interface InstallStep {
  /** The step's first paragraph (links keep their text). */
  text: Inline;
  /** The step's code block, if it has one. */
  code: InstallCode | null;
  /** Any paragraphs after the code block. */
  notes: Inline[];
}

export interface KitInstall {
  /** The release asset the download step links to, e.g. "codebase-docs.skill". */
  asset: string;
  /** "Option A: download the skill": its numbered steps (download, unzip, ask). */
  steps: InstallStep[];
  /** "Option B: install as a plugin": what follows the bold label, e.g. "(updates with /plugin)", and its commands. */
  plugin: { label: string; note: Inline; code: InstallCode };
  /** "## Claude app": its paragraph. */
  claudeApp: Inline;
  /** "## Not using Claude?": its paragraph. */
  otherTools: Inline;
  /** "## Your first 5 minutes": each item's file name (its leading code span) and the rest of the line. */
  firstMinutes: { file: string; text: Inline }[];
}

const DOWNLOAD_LABEL = /^Option [A-Z]: (download the skill)$/;
const PLUGIN_LABEL = /^Option [A-Z]: (install as a plugin)$/;

/**
 * The kit README's install sections (spec 010). Returns null while the Quickstart has no "download the skill" option
 * (kit releases before the `.skill` file); once it has one, every part must be there or this throws.
 */
export function parseInstall(source: string): KitInstall | null {
  const sections = sectionsAt(parseMarkdown(source), 2);
  const fail = (heading: string, message: string): never => {
    throw new KitContentError(README_PATH, `"${heading}": ${message}`);
  };
  const find = (heading: string): Section => sections.find((s) => s.heading === heading) ?? fail(heading, "section not found");

  const quick = find(QUICKSTART_HEADING);
  const download = optionAt(quick.nodes, DOWNLOAD_LABEL);
  if (download === -1) return null;

  const list = quick.nodes[download + 1];
  if (list?.type !== "list" || !(list as List).ordered) fail(QUICKSTART_HEADING, "the download option must be followed by a numbered list");
  const steps = (list as List).children.map((item, i) => {
    const [first, ...rest] = item.children;
    if (first?.type !== "paragraph") fail(QUICKSTART_HEADING, `step ${i + 1} must start with a sentence`);
    const codes = rest.filter((n): n is Code => n.type === "code");
    if (codes.length > 1) fail(QUICKSTART_HEADING, `step ${i + 1} has more than one code block`);
    return {
      text: toInline(unlink((first as Paragraph).children)),
      code: codes[0] ? { lang: codes[0].lang ?? null, value: codes[0].value } : null,
      notes: rest.filter((n): n is Paragraph => n.type === "paragraph").map((p) => toInline(unlink(p.children))),
    };
  });
  if (steps.length < 3) fail(QUICKSTART_HEADING, `the download option needs its 3 steps (download, unzip, ask), found ${steps.length}`);
  const asset = assetOf((list as List).children[0]?.children[0] as Paragraph);
  if (!asset) fail(QUICKSTART_HEADING, "step 1 must link the release asset, e.g. [`codebase-docs.skill`](…/releases/latest/download/codebase-docs.skill)");
  if (!steps[1]!.code || !steps[1]!.code.value.includes(asset!)) fail(QUICKSTART_HEADING, `step 2 must show the command that unzips ${asset}`);
  if (!steps[2]!.code) fail(QUICKSTART_HEADING, "step 3 must show the prompt in a code block");

  const pluginAt = optionAt(quick.nodes, PLUGIN_LABEL);
  if (pluginAt === -1) fail(QUICKSTART_HEADING, 'no "Option …: install as a plugin"');
  const pluginPara = quick.nodes[pluginAt] as Paragraph;
  const pluginCode = quick.nodes[pluginAt + 1];
  if (pluginCode?.type !== "code") fail(QUICKSTART_HEADING, "the plugin option must be followed by its commands in a code block");

  const firstPara = (heading: string): Inline => {
    const para = find(heading).nodes.find((n): n is Paragraph => n.type === "paragraph");
    if (!para) fail(heading, "no paragraph");
    return toInline(unlink(para!.children));
  };

  const minutes = find(FIRST_MINUTES_HEADING).nodes.find((n): n is List => n.type === "list");
  if (!minutes?.ordered) fail(FIRST_MINUTES_HEADING, "no numbered list");
  const firstMinutes = minutes!.children.map((item, i) => {
    const para = item.children[0];
    const [lead, ...rest] = para?.type === "paragraph" ? para.children : [];
    if (lead?.type !== "inlineCode") fail(FIRST_MINUTES_HEADING, `item ${i + 1} must start with a file name in backticks`);
    const text = toInline(unlink(rest as PhrasingContent[]));
    if (text[0]?.kind === "text") text[0] = { ...text[0], value: text[0].value.replace(/^[:,]\s*/, "") };
    return { file: (lead as { value: string }).value, text: text.filter((r) => r.value !== "") };
  });

  return {
    asset: asset!,
    steps,
    plugin: {
      label: labelOf(pluginPara, PLUGIN_LABEL),
      note: toInline(unlink(pluginPara.children.slice(1))),
      code: { lang: (pluginCode as Code).lang ?? null, value: (pluginCode as Code).value },
    },
    claudeApp: firstPara(CLAUDE_APP_HEADING),
    otherTools: firstPara(OTHER_TOOLS_HEADING),
    firstMinutes,
  };
}

/** Index of the paragraph that starts with a bold "Option X: …" label matching `label`, or -1. */
function optionAt(nodes: RootContent[], label: RegExp): number {
  return nodes.findIndex((n) => {
    const first = n.type === "paragraph" ? n.children[0] : undefined;
    return first?.type === "strong" && label.test(toText(first).trim());
  });
}

/** "install as a plugin" from "**Option B: install as a plugin**". */
function labelOf(para: Paragraph, label: RegExp): string {
  return label.exec(toText(para.children[0] as RootContent).trim())![1]!;
}

/** The file name a link in the paragraph downloads from a GitHub release, e.g. "codebase-docs.skill". */
function assetOf(para: Paragraph | undefined): string | null {
  for (const node of para?.children ?? []) {
    if (node.type !== "link") continue;
    const match = /\/releases\/(?:latest\/)?download\/(?:[^/]+\/)?([^/?#]+)$/.exec(node.url);
    if (match && toText(node).trim() === match[1]) return match[1]!;
  }
  return null;
}

/** Links as their content, so a linked `file name` keeps its code span (the site links file names itself). */
function unlink(nodes: PhrasingContent[]): PhrasingContent[] {
  return nodes.flatMap((n) => (n.type === "link" ? unlink(n.children) : [n]));
}
