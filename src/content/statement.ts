import { escapeHtml } from "./html/escape";
import { KitContentError } from "./kit/errors";
import type { KitContent } from "./kit/schema";
import { SKILL_PATH } from "./kit/parse-skill";

/*
 * Spec 015, the statement section (#context) and its dealt `word-highlight` moment. The words are the kit's own:
 * the first three sentences of the second paragraph under SKILL.md's h1 (the one that says why), read at build time. Nothing is typed here but
 * the phrase to set in the accent, which must be in them once. Any miss fails the build.
 */

/** How many of the opening paragraph's sentences the statement takes (M1). */
export const SENTENCES = 3;
/** The phrase set in <strong>, which the moment turns to the accent (M2). */
export const ACCENT = "removes those guesses";
/** The moment's bounds (taste meta.json: "one statement of 12 to 40 words"). */
export const MIN_WORDS = 12;
export const MAX_WORDS = 40;

export interface Statement {
  before: string;
  strong: string;
  after: string;
  words: number;
  /** SKILL.md at the pinned commit, the quote's source. */
  cite: string;
}

/** Words as a reader counts them: a dash standing alone isn't one. */
export const countWords = (text: string): number => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Which prose paragraph under SKILL.md's h1 holds the why: the first says what the skill does, the second why. */
export const PARAGRAPH = 2;

/** The prose paragraphs between the h1 and the first "##" heading, front matter skipped, each on one line. */
function introParagraphs(skill: string): string[] | null {
  const lines = skill.replace(/^---\n[\s\S]*?\n---\n/, "").split("\n");
  const h1 = lines.findIndex((l) => /^# \S/.test(l));
  if (h1 < 0) return null;
  const end = lines.findIndex((l, i) => i > h1 && /^#{1,6} /.test(l));
  const body = lines.slice(h1 + 1, end < 0 ? undefined : end).join("\n");
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p !== "" && !/^([-*>|]|\d+\.)\s/.test(p))
    .map((p) => p.replace(/\s+/g, " "));
}

export function statementFrom(kit: Pick<KitContent, "skill">): Statement {
  const fail = (why: string) => new KitContentError(SKILL_PATH, `the statement (spec 015): ${why}`);
  const paras = introParagraphs(kit.skill.text);
  if (!paras) throw fail("no h1");
  const para = paras[PARAGRAPH - 1];
  if (!para) throw fail(`no paragraph ${PARAGRAPH} under the h1 (${paras.length} found)`);
  const sentences = para.match(/[^.!?]+[.!?]+(?=\s|$)/g)?.map((s) => s.trim()) ?? [];
  if (sentences.length < SENTENCES) throw fail(`paragraph ${PARAGRAPH} has ${sentences.length} sentences, ${SENTENCES} are needed`);
  const text = sentences.slice(0, SENTENCES).join(" ");
  const words = countWords(text);
  if (words < MIN_WORDS || words > MAX_WORDS) throw fail(`${words} words; the moment takes ${MIN_WORDS} to ${MAX_WORDS}`);
  const at = text.indexOf(ACCENT);
  if (at < 0 || text.indexOf(ACCENT, at + 1) >= 0) throw fail(`"${ACCENT}" must be in it once`);
  return { before: text.slice(0, at), strong: ACCENT, after: text.slice(at + ACCENT.length), words, cite: kit.skill.url };
}

/** The label over the statement, also the section's accessible name (M4). */
export const STATEMENT_LABEL = "Why the kit exists";

/**
 * The section's inside as static HTML: the moment splits the statement into word spans as the page loads, maybe
 * before React hydrates it, so React must not own these children. The taste page model's markup, with a
 * <blockquote> (cite: SKILL.md at the pinned commit) for its <p>: the words are quoted from the kit, and the moment
 * names the whole statement with aria-label, which a <p> may not carry.
 */
export const statementHtml = (s: Statement): string =>
  `<div class="wrap"><p class="t-label statement__label">${escapeHtml(STATEMENT_LABEL)}</p>` +
  `<blockquote class="mo-wh__text" cite="${escapeHtml(s.cite)}">${escapeHtml(s.before)}<strong>${escapeHtml(s.strong)}</strong>${escapeHtml(s.after)}</blockquote></div>`;
