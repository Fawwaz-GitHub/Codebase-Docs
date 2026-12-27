import { describe, expect, it } from "vitest";
import { kitContent } from ".";
import { heroExample, heroTree } from "./hero";

describe("heroTree", () => {
  it("matches the real kit", () => {
    expect(heroTree(kitContent).map((f) => f.path)).toEqual([
      "PROJECT.md", "README.md", "AGENTS.md", "CLAUDE.md", "DESIGN.md", "docs/ARCHITECTURE.md",
    ]);
    expect(heroTree(kitContent).at(-1)).toMatchObject({ folder: "docs/", name: "ARCHITECTURE.md" });
  });

  it("fails when the kit drops a template", () => {
    const content = { ...kitContent, templates: kitContent.templates.filter((t) => t.fileName !== "DESIGN.md") };
    expect(() => heroTree(content)).toThrowError(/shows DESIGN.md, but the kit has no such template/);
  });

  it("fails when selection.md moves a file", () => {
    const content = structuredClone(kitContent);
    for (const p of content.selection.filesByPhase)
      for (const r of p.rules) r.files = r.files.map((f) => (f === "docs/ARCHITECTURE.md" ? "ARCHITECTURE.md" : f));
    expect(() => heroTree(content)).toThrowError(/doesn't place a file there/);
  });
});

describe("heroExample", () => {
  it("names one of the kit's examples", () => {
    expect(heroExample(kitContent)).toBe("fitzone-booking");
    expect(() => heroExample(kitContent, "gym-app")).toThrow(/no such example/);
  });
});
