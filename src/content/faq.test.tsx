import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Faq } from "@/components/sections/Faq";
import { KitContentError } from "./kit/errors";
import { loadKitContent } from "./kit/load";
import type { KitContent } from "./kit/schema";
import { answerParts, FAQ, faqData, plain, uncheckedFaq, type FaqEntry } from "./faq";

/* Spec 012: the FAQ's answers are ours, but every source, file name and the license are checked against the kit. */
const KIT = path.resolve(__dirname, "../../kit");
const content = loadKitContent(KIT);
const with1 = (e: Partial<FaqEntry>): FaqEntry[] => [{ ...FAQ[0]!, ...e }];

describe("the kit's docs (loader)", () => {
  it("reads each prose doc with its headings at the pinned commit", () => {
    const readme = content.docs.find((d) => d.path === "README.md")!;
    expect(readme.headings).toContain("Not using Claude?");
    expect(readme.url).toContain(`/blob/${content.kit.commit}/README.md`);
    expect(content.docs.find((d) => d.path === "LICENSE")!.headings).toEqual([]);
  });
});

describe("faqData", () => {
  it("passes on the real kit, nine answers in order", () => {
    const d = faqData(content);
    expect(d.entries.map((e) => e.id)).toEqual(["readme", "context", "all-files", "without-claude", "overwrite", "privacy", "stale", "client-work", "license"]);
    expect(d.issuesUrl).toBe("https://github.com/Fawwaz-GitHub/codebase-docs-kit/issues");
  });

  it("keeps every answer to 3 sentences and 50 words, every question to 60 characters", () => {
    for (const e of FAQ) {
      expect(e.question.length).toBeLessThanOrEqual(60);
      expect(plain(e.answer).split(/\s+/).length).toBeLessThanOrEqual(50);
    }
    const long = `${"word ".repeat(51).trim()}.`;
    expect(() => faqData(content, with1({ answer: long }))).toThrow(/51 words/);
    expect(() => faqData(content, with1({ answer: "One. Two. Three. Four." }))).toThrow(/more than 3 sentences/);
    expect(() => faqData(content, with1({ question: "x".repeat(61) }))).toThrow(/over 60 characters/);
  });

  it("fails when a source file or heading is gone", () => {
    expect(() => faqData(content, with1({ sources: [{ path: "docs/NOPE.md" }] }))).toThrow(KitContentError);
    expect(() => faqData(content, with1({ sources: [{ path: "README.md", heading: "Not a heading" }] }))).toThrow(/no longer there/);
    expect(() => faqData(content, with1({ sources: [] }))).toThrow(/no kit source/);
  });

  it("fails when an answer names a file the kit doesn't have", () => {
    expect(() => faqData(content, with1({ answer: "No. See `STYLE.md` instead." }))).toThrow(/names STYLE\.md/);
    const renamed: KitContent = { ...content, templates: content.templates.filter((t) => t.fileName !== "AGENTS.md") };
    // AGENTS.md is still placed by selection.md, so drop it there too
    renamed.selection = {
      ...content.selection,
      filesByPhase: content.selection.filesByPhase.map((p) => ({ ...p, rules: p.rules.map((r) => ({ ...r, files: r.files.filter((f) => f !== "AGENTS.md") })) })),
    };
    expect(() => faqData(renamed)).toThrow(/names AGENTS\.md/);
  });

  it("fails when the kit's license changes", () => {
    expect(() => faqData({ ...content, kit: { ...content.kit, license: "Apache-2.0" } })).toThrow(/license is Apache-2\.0/);
  });

  it("keeps TODOs out of the text, and checks ids and dates", () => {
    expect(() => faqData(content, with1({ answer: "No. TODO check this." }))).toThrow(/put it in "check"/);
    expect(() => faqData(content, [FAQ[0]!, FAQ[0]!])).toThrow(/unique/);
    expect(() => faqData(content, with1({ verified: "soon" }))).toThrow(/false or a date/);
    expect(() => faqData(content, with1({ verified: "2026-12-09" }))).not.toThrow();
  });

  it("lists what's left to check", () => {
    expect(uncheckedFaq()).toEqual([]); // all nine checked by the maintainer, 2026-12-15
    expect(uncheckedFaq(with1({ verified: false, check: undefined }))[0]).toMatch(/not verified yet/);
    expect(uncheckedFaq(with1({ verified: "2026-12-09", check: undefined }))).toEqual([]);
    expect(uncheckedFaq(with1({ verified: "2026-12-09", check: "x" }))[0]).toMatch(/TODO x/);
  });

  it("splits file names out of an answer", () => {
    expect(answerParts("Start with `PROJECT.md`, then go.")).toEqual([
      { text: "Start with ", file: false },
      { text: "PROJECT.md", file: true },
      { text: ", then go.", file: false },
    ]);
  });
});

describe("<Faq />", () => {
  const data = faqData(content);
  const html = renderToStaticMarkup(<Faq data={data} />);

  it("has one h2, nine native rows and the issues link", () => {
    expect(html.match(/<h2/g)).toHaveLength(1);
    expect(html).toContain("FAQ about the kit");
    expect(html.match(/<details/g)).toHaveLength(9);
    expect(html.match(/<summary class="faq__sum"><h3 class="faq__q">/g)).toHaveLength(9);
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html).toContain('id="faq-license"');
    expect(html).toContain(`href="${data.issuesUrl}"`);
    expect(html).not.toContain('class="faq ');
  });

  it("shows file names in mono and no TODO", () => {
    expect(html).toContain('<code class="file">PROJECT.md</code>');
    expect(html).not.toMatch(/TODO/);
  });

  it("emits FAQPage JSON-LD that matches the visible text", () => {
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1]!);
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity).toHaveLength(9);
    FAQ.forEach((e, i) => {
      expect(ld.mainEntity[i].name).toBe(e.question);
      expect(ld.mainEntity[i].acceptedAnswer.text).toBe(plain(e.answer));
      expect(ld.mainEntity[i].acceptedAnswer.text).not.toContain("`");
    });
  });
});
