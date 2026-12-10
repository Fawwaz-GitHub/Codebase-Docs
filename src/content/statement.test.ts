import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { kitContent } from ".";
import { KitContentError } from "./kit/errors";
import { ACCENT, countWords, MAX_WORDS, MIN_WORDS, statementFrom, statementHtml } from "./statement";

/* Spec 015, M9: the statement is the kit's own words, read at build time, and the build fails on any miss. */
const SKILL = readFileSync(path.resolve(__dirname, "../../kit/skills/codebase-docs/SKILL.md"), "utf8");
const withText = (text: string) => ({ skill: { ...kitContent.skill, text } });

describe("the statement (spec 015)", () => {
  it("is the first three sentences of the second paragraph under SKILL.md's h1, from the pinned kit", () => {
    const body = SKILL.replace(/^---\n[\s\S]*?\n---\n/, "");
    const para = body.split(/\n# [^\n]+\n+/)[1]!.split(/\n\s*\n/)[1]!.replace(/\s+/g, " ").trim();
    const s = statementFrom(kitContent);
    const text = s.before + s.strong + s.after;
    expect(para.startsWith(text)).toBe(true);
    expect(text.match(/[.!?](\s|$)/g)).toHaveLength(3);
    expect(s.words).toBe(countWords(text));
    expect(s.words).toBeGreaterThanOrEqual(MIN_WORDS);
    expect(s.words).toBeLessThanOrEqual(MAX_WORDS);
    expect(s.strong).toBe(ACCENT);
  });

  it("counts words as a reader does", () => {
    expect(countWords("it guesses — and it guesses")).toBe(5);
    expect(countWords("accurate, project-specific files")).toBe(3);
  });

  it("fails the build when the kit's opening changes shape", () => {
    const doc = (p: string) => withText(`# T\n\nWhat the skill does.\n\n${p}\n\n## Next\n\nLater text.\n`);
    expect(() => statementFrom(withText("# Title\n\nOnly one paragraph.\n\n## Next\n\nNot the intro.\n"))).toThrow(KitContentError);
    expect(() => statementFrom(withText("No heading here."))).toThrow(/no h1/);
    expect(() => statementFrom(withText("# Title\n\nOnly one paragraph.\n"))).toThrow(/no paragraph 2 under the h1 \(1 found\)/);
    expect(() => statementFrom(doc("One sentence. Two sentences."))).toThrow(/2 sentences/);
    expect(() => statementFrom(doc("Short one. Short two. It removes those guesses."))).toThrow(/words; the moment takes/);
    const long = "word ".repeat(40).trim();
    expect(() => statementFrom(doc(`${long}. And it removes those guesses. More.`))).toThrow(/words/);
    expect(() =>
      statementFrom(doc("An agent starts every session knowing nothing at all today. It guesses about the whole project. It fixes nothing at all for anyone.")),
    ).toThrow(/must be in it once/);
    expect(statementFrom(doc("An agent starts every session knowing nothing at all. It guesses. A small set of files removes those guesses for good.")).strong).toBe(ACCENT);
  });

  it("writes the taste page model's markup, escaped", () => {
    const html = statementHtml({ before: "A <b> & ", strong: ACCENT, after: ".", words: 5, cite: "https://x.test/a?b=1&c=2" });
    expect(html).toBe(
      `<div class="wrap"><p class="t-label statement__label">Why the kit exists</p><blockquote class="mo-wh__text" cite="https://x.test/a?b=1&amp;c=2">A &lt;b&gt; &amp; <strong>${ACCENT}</strong>.</blockquote></div>`,
    );
    expect(statementFrom(kitContent).cite).toBe(kitContent.skill.url);
  });
});
