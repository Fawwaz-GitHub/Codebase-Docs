import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadKitContent } from "./kit/load";
import { templateNavGroups } from "./templates-nav";

describe("templateNavGroups (real kit)", () => {
  const content = loadKitContent(path.resolve(__dirname, "../../kit"));
  const groups = templateNavGroups(content);

  it("lists every template exactly once", () => {
    const listed = groups.flatMap((g) => g.links.map((l) => l.fileName)).sort();
    expect(listed).toEqual(content.templates.map((t) => t.fileName).sort());
  });

  it("puts files where the kit's selection.md puts them", () => {
    const where = (file: string) => groups.find((g) => g.links.some((l) => l.fileName === file))?.label;
    expect(where("AGENTS.md")).toBe("Repo root");
    expect(where("ARCHITECTURE.md")).toBe("docs/");
    expect(where("spec.md")).toBe("Specs and decisions");
    expect(where("adr.md")).toBe("Specs and decisions");
  });

  it("keeps grey lines within 30 characters", () => {
    for (const l of groups.flatMap((g) => g.links)) expect(l.meta.length).toBeLessThanOrEqual(30);
  });
});
