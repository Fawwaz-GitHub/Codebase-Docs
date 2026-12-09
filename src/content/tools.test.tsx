import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Tools } from "@/components/sections/Tools";
import { KitContentError } from "./kit/errors";
import { loadKitContent } from "./kit/load";
import { FILE_GUIDE_PATH, parseFileGuidePointers } from "./kit/parse-guide";
import { AGENTS_MD_URL, TOOL_FILES, toolsData, unverifiedClaims, type ToolClaim } from "./tools";

/* Spec 011: every tool's own file pointing to AGENTS.md. The files must stay in the kit's file guide. */
const KIT = path.resolve(__dirname, "../../kit");
const dirs: string[] = [];
afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

function kitCopy(edit: (guide: string) => string): string {
  const dir = mkdtempSync(path.join(tmpdir(), "kit-tools-"));
  dirs.push(dir);
  cpSync(KIT, dir, { recursive: true, filter: (src) => path.basename(src) !== ".git" });
  const file = path.join(dir, FILE_GUIDE_PATH);
  writeFileSync(file, edit(readFileSync(file, "utf8")));
  const git = (...args: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@test.invalid", ...args]);
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "kit copy");
  return dir;
}

const GUIDE = readFileSync(path.join(KIT, FILE_GUIDE_PATH), "utf8");

describe("parseFileGuidePointers", () => {
  it("reads the real file guide", () => {
    const p = parseFileGuidePointers(GUIDE);
    expect(p.heading).toBe("CLAUDE.md and other tool-specific files");
    expect(p.files).toEqual(["CLAUDE.md", ".cursorrules", ".cursor/rules/", ".github/copilot-instructions.md", "GEMINI.md"]);
  });

  it("fails without the heading", () => {
    expect(() => parseFileGuidePointers(GUIDE.replace("other tool-specific files", "other files"))).toThrow(KitContentError);
  });

  it("fails without file names in backticks", () => {
    const src = "## CLAUDE.md and other tool-specific files\n(the tool files)\n- **Must:** a pointer to AGENTS.md.\n";
    expect(() => parseFileGuidePointers(src)).toThrow(/no file names/);
  });

  it("fails when the pointer rule is gone", () => {
    expect(() => parseFileGuidePointers(GUIDE.replace("**Must:** a pointer to AGENTS.md", "**Must:** a copy of AGENTS.md"))).toThrow(
      /pointer to AGENTS\.md/,
    );
  });
});

describe("toolsData", () => {
  const content = loadKitContent(KIT);

  it("builds the hub from the real kit", () => {
    const d = toolsData(content);
    expect(d.centre).toBe("AGENTS.md");
    expect(d.spokes.map((s) => s.path)).toEqual(["CLAUDE.md", ".cursor/rules/", ".github/copilot-instructions.md", "GEMINI.md"]);
    expect(d.pointsTo).toBe("points to AGENTS.md");
    expect(d.ruleUrl).toMatch(/file-guide\.md#claudemd-and-other-tool-specific-files$/);
    expect(d.alt).toContain(".github/copilot-instructions.md (GitHub Copilot)");
    expect(d.agentsMdUrl).toBe(AGENTS_MD_URL);
  });

  it("fails when the kit's file guide drops a file the site names", () => {
    const dir = kitCopy((g) => g.replace(", `GEMINI.md`", ""));
    expect(() => toolsData(loadKitContent(dir))).toThrow(/names GEMINI\.md/);
  });

  it("checks each claim's source and verified date", () => {
    const one = (c: Partial<ToolClaim>): ToolClaim[] => [{ ...TOOL_FILES[0]!, ...c }];
    expect(() => toolsData(content, one({ source: "http://example.com" }))).toThrow(/https URL/);
    expect(() => toolsData(content, one({ verified: "last week" }))).toThrow(/false or a date/);
    expect(() => toolsData(content, one({ verified: "2026-12-09" }))).not.toThrow();
  });

  it("lists the claims still to verify", () => {
    expect(unverifiedClaims(TOOL_FILES)).toHaveLength(TOOL_FILES.filter((c) => c.verified === false).length);
    expect(unverifiedClaims([{ ...TOOL_FILES[0]!, verified: "2026-12-09" }])).toEqual([]);
    for (const c of TOOL_FILES) expect(c.source).toMatch(/^https:\/\//);
  });
});

describe("<Tools />", () => {
  const html = renderToStaticMarkup(<Tools data={toolsData(loadKitContent(KIT))} />);
  const specs = [...html.matchAll(/<script type="application\/json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]!));

  it("has one h2, the line and the agents.md link", () => {
    expect(html.match(/<h2/g)).toHaveLength(1);
    expect(html).toContain("One source of truth, every tool.");
    expect(html).toContain("The skill runs in Claude. The templates and guide work with any tool that reads Markdown.");
    expect(html).toContain(`href="https://agents.md"`);
    expect(html).toContain("Which tools read AGENTS.md?");
  });

  it("carries the hub and the phone tree, each with its alt and four files", () => {
    expect(specs.map((s) => s.layout)).toEqual(["hub", "tree"]);
    const [hub, tree] = specs;
    expect(hub.center.label).toBe("AGENTS.md");
    expect(hub.spokes).toHaveLength(4);
    expect(hub.spokes[0]).toEqual({ label: "CLAUDE.md", sub: "Claude Code · points to AGENTS.md", kind: "card" });
    expect(tree.root.children).toHaveLength(4);
    expect(hub.alt).toBe(tree.alt);
    expect(html.match(/role="img" aria-label="AGENTS\.md in the centre/g)).toHaveLength(2);
  });

  it("keeps a list of the same facts for no JS", () => {
    expect(html.match(/<li><code class="file">/g)).toHaveLength(8);
    expect(html).not.toMatch(/<img|data-icon/);
  });
});
