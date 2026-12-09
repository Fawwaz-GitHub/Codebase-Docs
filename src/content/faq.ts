import { kitPlaces } from "./kit-paths";
import { KitContentError } from "./kit/errors";
import type { KitContent } from "./kit/schema";

/*
 * The FAQ (spec 012). Our own words, drafted from the kit's docs: each answer names where the kit says it, and the
 * build checks those files and headings still exist at the pinned commit. File names go in `backticks` (mono on the
 * page, plain in the JSON-LD). `check` is a TODO for the maintainer and is never rendered; `verified` becomes the
 * date it was checked. Until then the build lists the entry.
 */

/** A kit file (one of KIT_DOCS in the loader) and, optionally, a heading in it. */
export interface KitSource {
  path: string;
  heading?: string;
}

export interface FaqEntry {
  /** The row id: #faq-<id>. */
  id: string;
  /** At most 60 characters (taste copy). */
  question: string;
  /** At most 3 sentences and 50 words. */
  answer: string;
  sources: KitSource[];
  /** A TODO for the maintainer. Never rendered. */
  check?: string;
  /** false, or the date (YYYY-MM-DD) a person checked the answer against the kit. */
  verified: false | string;
}

const GUIDE = "guide/AI_ERA_CODEBASE_DOCS_GUIDE.md";
const SKILL = "skills/codebase-docs/SKILL.md";

export const FAQ: readonly FaqEntry[] = [
  {
    id: "readme",
    question: "Isn't this just a README?",
    answer:
      "No. A README is the front door for people: what the project is and how to run it. Agents also need the why, the non-goals and the rules, so the kit adds `PROJECT.md` and `AGENTS.md` and links them from the README.",
    sources: [
      { path: GUIDE, heading: "1. Why Docs Matter More When AI Writes Code" },
      { path: GUIDE, heading: "README.md" },
    ],
    verified: false,
  },
  {
    id: "context",
    question: "Won't long docs waste my agent's context?",
    answer:
      "They would, so the kit keeps them short. `AGENTS.md` stays under about 150 lines and `PROJECT.md` fits on one page, with the detail in `docs/` and linked. Every line an agent loads each session has to earn its place.",
    sources: [
      { path: GUIDE, heading: "3. The Golden Rule" },
      { path: GUIDE, heading: "13. Anti-Patterns to Avoid" },
      { path: SKILL, heading: "Step 3 — Write the files" },
    ],
    verified: false,
  },
  {
    id: "all-files",
    question: "Do I need all these files?",
    answer:
      "No. Start with `PROJECT.md` and `AGENTS.md`, plus a `CLAUDE.md` that points to it if you use Claude. Add the rest only when a trigger fires: a mistake made twice, a decision that's expensive to reverse, or something that can break, cost money or leak data.",
    sources: [
      { path: GUIDE, heading: "3. The Golden Rule" },
      { path: GUIDE, heading: "Quick Start" },
    ],
    verified: false,
  },
  {
    id: "without-claude",
    question: "Does it work without Claude?",
    answer:
      "Partly. The skill runs in Claude, but the templates and the guide are plain Markdown for any AI tool. Copy the templates, start with `PROJECT.md` then `AGENTS.md`, and point your tool's own file at `AGENTS.md`.",
    sources: [
      { path: "README.md", heading: "Not using Claude?" },
      { path: "PROJECT.md", heading: "Goals" },
    ],
    check:
      'v0.1.0 says Claude Code only; the kit change waiting on the bump adds the Claude app. Check "runs in Claude" for the release this goes out with.',
    verified: false,
  },
  {
    id: "overwrite",
    question: "Will it overwrite my existing docs?",
    answer:
      "No. The skill tells Claude to edit and extend your files and keep your voice. If it merges duplicated agent rules into `AGENTS.md` and turns the others into pointers, it says so, so review the diff as you would any agent change.",
    sources: [
      { path: SKILL, heading: "Step 3 — Write the files" },
      { path: GUIDE, heading: "13. Anti-Patterns to Avoid" },
    ],
    check: 'This is what the skill instructs, not a guarantee. Is "No." too strong? An alternative is "It shouldn\'t."',
    verified: false,
  },
  {
    id: "privacy",
    question: "Is my code sent anywhere?",
    answer:
      "The kit sends nothing: it's Markdown and a skill, with no server, API or tracking. The skill runs in your own Claude session, which reads your repo as it does for any task, under your Claude plan's terms.",
    sources: [{ path: "SECURITY.md" }, { path: "PROJECT.md", heading: "Non-goals — do NOT build" }],
    check:
      "The second sentence is about Claude, not the kit. Check the wording, and whether to link Anthropic's privacy page.",
    verified: false,
  },
  {
    id: "stale",
    question: "How do I keep docs from going stale?",
    answer:
      "Change a doc in the same pull request as the code it describes. Once a month, spend 15 minutes checking that `PROJECT.md` is still true and `AGENTS.md` commands still run. Or ask the skill for an audit: it checks the docs against the code and lists what's missing or stale.",
    sources: [
      { path: GUIDE, heading: "3. The Golden Rule" },
      { path: GUIDE, heading: "14. Maintenance Checklist" },
      { path: SKILL, heading: "Auditing existing docs" },
    ],
    verified: false,
  },
  {
    id: "client-work",
    question: "Can I use it for client projects?",
    answer:
      "Yes: client work is one of the project types it's written for. The guide has a client-project layout and `HANDOVER.md` for handover, and two of the three examples are fictional client projects. Keep real client data out of the docs; use placeholders.",
    sources: [
      { path: "README.md", heading: "Examples" },
      { path: GUIDE, heading: "7.3 Variant: client project" },
      { path: GUIDE, heading: "docs/HANDOVER.md (client work)" },
      { path: GUIDE, heading: "13. Anti-Patterns to Avoid" },
    ],
    verified: false,
  },
  {
    id: "license",
    question: "What's the license?",
    answer:
      "MIT. You can use, change and share the kit, in commercial and client work too, as long as copies of the kit keep its license notice.",
    sources: [{ path: "LICENSE" }, { path: "README.md", heading: "License" }],
    check:
      "Confirm you don't want to say anything about docs written from the templates (the answer stays silent on them on purpose).",
    verified: false,
  },
];

/** The answer as plain text: backticks dropped (the JSON-LD and the word count). */
export const plain = (answer: string) => answer.replace(/`/g, "");

/** An answer split into text and file names, for the page (file names render in mono). */
export function answerParts(answer: string): { text: string; file: boolean }[] {
  return answer
    .split(/(`[^`]+`)/)
    .filter(Boolean)
    .map((part) => (part.startsWith("`") ? { text: part.slice(1, -1), file: true } : { text: part, file: false }));
}

const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-Z`])/).filter(Boolean).length;
const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

export interface FaqData {
  entries: { id: string; question: string; parts: { text: string; file: boolean }[] }[];
  /** FAQPage structured data, built from the same entries. */
  jsonLd: object;
  issuesUrl: string;
}

/**
 * Checks every entry against the kit and the copy limits, and builds the section's data. Throws (the build fails)
 * when a source file or heading is gone, a named file isn't the kit's, the license changed, or an answer is too long.
 */
export function faqData(content: KitContent, entries: readonly FaqEntry[] = FAQ): FaqData {
  const ids = new Set<string>();
  const knownFile = (name: string) =>
    kitPlaces(content, name) ||
    content.templates.some((t) => t.fileName === name) ||
    content.fileGuide.pointers.files.includes(name);
  for (const e of entries) {
    const where = `the FAQ's "${e.question}"`;
    if (!/^[a-z0-9-]+$/.test(e.id) || ids.has(e.id)) throw new Error(`faq: id "${e.id}" must be unique, lower case and hyphens`);
    ids.add(e.id);
    if (e.question.length > 60) throw new Error(`faq: ${where} is over 60 characters`);
    const text = plain(e.answer);
    if (sentences(text) > 3) throw new Error(`faq: ${where} has more than 3 sentences`);
    if (words(text) > 50) throw new Error(`faq: ${where} has ${words(text)} words (at most 50)`);
    if (/TODO/i.test(e.question + e.answer)) throw new Error(`faq: ${where} has a TODO in its text; put it in "check"`);
    if (e.verified !== false && !/^\d{4}-\d{2}-\d{2}$/.test(e.verified)) throw new Error(`faq: verified for ${where} must be false or a date`);
    if (e.sources.length === 0) throw new Error(`faq: ${where} cites no kit source`);
    for (const s of e.sources) {
      const doc = content.docs.find((d) => d.path === s.path);
      if (!doc) throw new KitContentError(s.path, `${where} cites it, but it isn't one of the kit docs the loader reads`);
      if (s.heading && !doc.headings.includes(s.heading)) throw new KitContentError(s.path, `${where} cites the heading "${s.heading}", which is no longer there`);
    }
    for (const part of answerParts(e.answer)) {
      if (part.file && !knownFile(part.text)) throw new KitContentError("skills/codebase-docs/", `${where} names ${part.text}, which the kit doesn't place or have a template for`);
    }
  }
  const license = entries.find((e) => e.id === "license");
  if (license && !license.answer.startsWith(`${content.kit.license}.`)) {
    throw new KitContentError("LICENSE", `the kit's license is ${content.kit.license}, but the FAQ answer says "${license.answer.slice(0, 20)}…"`);
  }
  return {
    entries: entries.map((e) => ({ id: e.id, question: e.question, parts: answerParts(e.answer) })),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: entries.map((e) => ({ "@type": "Question", name: e.question, acceptedAnswer: { "@type": "Answer", text: plain(e.answer) } })),
    },
    issuesUrl: `${content.kit.repoUrl}/issues`,
  };
}

/** Entries a person hasn't checked yet, or with a TODO, for the build's warning. */
export function uncheckedFaq(entries: readonly FaqEntry[] = FAQ): string[] {
  return entries
    .filter((e) => e.verified === false || e.check)
    .map((e) => `${e.id}: ${e.check ? `TODO ${e.check}` : "not verified yet"}`);
}
