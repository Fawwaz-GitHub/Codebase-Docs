import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { KitContentError } from "./errors";
import { loadKitContent } from "./load";
import { applicability, parseSelection, SELECTION_PATH } from "./parse-selection";
import { parseTemplate, templateSlug } from "./parse-template";
import { parseLicense, parseSkillSteps, SKILL_PATH } from "./parse-skill";

const KIT = path.resolve(__dirname, "../../../kit");
const realSelection = readFileSync(path.join(KIT, SELECTION_PATH), "utf8");

describe("the real kit (submodule)", () => {
  const content = loadKitContent(KIT);

  it("loads every template with a real title", () => {
    expect(content.templates.length).toBeGreaterThan(0);
    for (const t of content.templates) {
      expect(t.title).not.toMatch(/^(name|tokens_source):/);
      expect(t.githubUrl).toContain(`/blob/${content.kit.commit}/skills/codebase-docs/templates/${t.fileName}`);
    }
    expect(content.templates.find((t) => t.fileName === "DESIGN.md")?.title).toBe("DESIGN.md");
  });

  it("keeps template bodies byte-for-byte", () => {
    for (const t of content.templates) {
      expect(t.body).toBe(readFileSync(path.join(KIT, "skills/codebase-docs/templates", t.fileName), "utf8"));
    }
  });

  it("has every phase in both the Phases table and a Phase section", () => {
    const { phases, filesByPhase } = content.selection;
    expect(filesByPhase.map((p) => p.phase)).toEqual(phases.map((p) => p.number));
  });

  it("starts with PROJECT.md in phase 0", () => {
    expect(content.selection.filesByPhase[0].rules[0].files).toEqual(["PROJECT.md"]);
  });
});

describe("drift fails loudly", () => {
  const expectDrift = (source: string, message: RegExp) =>
    expect(() => parseSelection(source)).toThrowError(message);

  it("a renamed project-type column", () => {
    expectDrift(realSelection.replace("| Client work |", "| Agency work |"), /unknown project-type column "Agency work"/);
  });

  it("a missing project-type column", () => {
    expectDrift(
      realSelection
        .replace("| Phase | Client work | SaaS | Open source | Internal tool | Library |\n|---|---|---|---|---|---|", "| Phase | Client work | SaaS | Open source | Internal tool |\n|---|---|---|---|---|")
        .replace(/^(\| \*\*\d — .*?\|.*?\|.*?\|.*?\|.*?\|).*\|$/gm, "$1"),
      /one column per project type/,
    );
  });

  it("a phase section with no matching row in the Phases table", () => {
    expectDrift(realSelection.replace("## Phase 3 — grow / maintain", "## Phase 4 — grow / maintain"), /don't match/);
  });

  it("a removed section", () => {
    expectDrift(realSelection.replace("## Situational", "## Sometimes"), /missing "## Situational"/);
  });

  it("a file row without a file name in backticks", () => {
    expectDrift(realSelection.replace("| `PROJECT.md` | Always |", "| PROJECT.md | Always |"), /no file name in backticks/);
  });

  it("a missing kit checkout", () => {
    const empty = mkdtempSync(path.join(tmpdir(), "kit-empty-"));
    try {
      expect(() => loadKitContent(empty)).toThrowError(/git submodule update --init/);
    } finally {
      rmSync(empty, { recursive: true, force: true });
    }
  });

  describe("on a copy of the kit", () => {
    let dir = "";
    afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

    it("an empty template", () => {
      dir = mkdtempSync(path.join(tmpdir(), "kit-copy-"));
      cpSync(KIT, dir, { recursive: true });
      writeFileSync(path.join(dir, "skills/codebase-docs/templates/AGENTS.md"), "");
      expect(() => loadKitContent(dir)).toThrowError(KitContentError);
    });
  });
});

describe("helpers", () => {
  it("reads applicability cells", () => {
    expect(applicability("✅")).toEqual({ level: "yes", note: "" });
    expect(applicability("✅ (release notes for client)")).toEqual({ level: "yes", note: "release notes for client" });
    expect(applicability("Should")).toEqual({ level: "should", note: "" });
    expect(applicability("—")).toEqual({ level: "no", note: "" });
    expect(applicability("If users")).toEqual({ level: "conditional", note: "If users" });
  });

  it("slugs template names", () => {
    expect(templateSlug("AGENTS.md")).toBe("agents-md");
    expect(templateSlug("adr.md")).toBe("adr");
  });

  it("rejects a template without a heading", () => {
    expect(() => parseTemplate("X.md", "just text\n", "https://example.com/x")).toThrowError(/no heading/);
  });
});

describe("skill steps and license (spec 003)", () => {
  const skill = readFileSync(path.join(KIT, SKILL_PATH), "utf8");

  it("reads the real kit's three steps and MIT", () => {
    const content = loadKitContent(KIT);
    expect(content.skillSteps).toEqual(["Gather context", "Decide which files", "Write the files"]);
    expect(content.kit.license).toBe("MIT");
  });

  it("fails when the step headings go", () => {
    expect(() => parseSkillSteps(skill.replace(/^## Step \d+ — /gm, "## "))).toThrowError(/no "## Step N — Name" headings/);
  });

  it("fails when steps are out of order", () => {
    expect(() => parseSkillSteps(skill.replace("## Step 2 —", "## Step 4 —"))).toThrowError(/not numbered/);
  });

  it("fails on a license line it can't read", () => {
    expect(parseLicense("Apache License\n")).toBe("Apache");
    expect(() => parseLicense("Copyright (c) someone\n")).toThrowError(/doesn't name a license/);
  });
});
