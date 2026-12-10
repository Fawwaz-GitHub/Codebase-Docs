import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadKitContent } from "./kit/load";
import { parseReadmeIntro } from "./kit/parse-examples";
import { llmsTxt } from "./llms";

/* Spec 014, L6: /llms.txt is built from the kit at the pinned commit; nothing about the kit is typed by hand. */
const KIT = path.resolve(__dirname, "../../kit");
const content = loadKitContent(KIT);
const dirs: string[] = [];
afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

function kitCopy(edit: (dir: string) => void): string {
  const dir = mkdtempSync(path.join(tmpdir(), "kit-llms-"));
  dirs.push(dir);
  cpSync(KIT, dir, { recursive: true, filter: (src) => path.basename(src) !== ".git" });
  edit(dir);
  const git = (...args: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@test.invalid", ...args]);
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "kit copy");
  return dir;
}

describe("llmsTxt", () => {
  const text = llmsTxt(content, "https://docs.example.com");
  const lines = text.split("\n");

  it("has the llmstxt.org shape: an h1, the summary quote, then h2 sections of links", () => {
    expect(lines[0]).toBe("# codebase-docs-kit");
    expect(lines[2]).toBe(`> ${content.kit.description}`);
    expect(lines.filter((l) => l.startsWith("## "))).toEqual(["## Guide", "## Templates", "## Examples", "## Optional"]);
    expect(text).toContain(`Version v${content.kit.version}, MIT license. Website: https://docs.example.com/`);
  });

  it("lists every template and example folder, each linked at the pinned commit", () => {
    for (const t of content.templates) expect(text).toContain(`- [${t.fileName}](${t.githubUrl})`);
    expect(lines.filter((l) => l.includes("/skills/codebase-docs/templates/"))).toHaveLength(content.templates.length);
    for (const name of ["fitzone-booking", "sunrise-dental", "taskboard-audit"]) {
      expect(text).toContain(`- [${name}](${content.kit.repoUrl}/tree/${content.kit.commit}/examples/${name})`);
    }
    for (const url of text.match(/\]\((https:\/\/github\.com[^)]+)\)/g) ?? []) {
      if (!url.endsWith(`${content.kit.repoUrl})`)) expect(url).toContain(content.kit.commit);
    }
  });

  it("quotes the guide's title and the README's first paragraph, its links made absolute", () => {
    expect(text).toContain("- [Markdown Files for a Modern, AI-Assisted Codebase](");
    expect(content.readmeIntro).toMatch(/^Which Markdown files give AI coding agents/);
    expect(content.readmeIntro).toContain(`(${content.kit.repoUrl}/blob/${content.kit.commit}/PROJECT.md)`);
    expect(parseReadmeIntro("# X\n\nSee [a](docs/a.md), [b](https://b.example) and [c](#c).\n", (r) => `ABS/${r}`)).toBe(
      "See [a](ABS/docs/a.md), [b](https://b.example) and [c](#c).",
    );
  });

  it("follows the kit: a new example folder shows up, an empty examples/ fails the build", () => {
    const dir = kitCopy((d) => {
      cpSync(path.join(d, "examples/fitzone-booking"), path.join(d, "examples/new-example"), { recursive: true });
    });
    expect(llmsTxt(loadKitContent(dir), "http://localhost:3000")).toContain("- [new-example](");
    const empty = kitCopy((d) => {
      rmSync(path.join(d, "examples"), { recursive: true });
      execFileSync("mkdir", [path.join(d, "examples")]);
    });
    // v0.2.0's README names example files, so whichever examples check runs first fails the build
    expect(() => loadKitContent(empty)).toThrow(/examples(\/|: )/);
  });

  it("takes the summary from plugin.json", () => {
    const dir = kitCopy((d) => {
      const file = path.join(d, ".claude-plugin/plugin.json");
      const json = JSON.parse(readFileSync(file, "utf8"));
      writeFileSync(file, JSON.stringify({ ...json, description: "A different, long enough description." }));
    });
    expect(llmsTxt(loadKitContent(dir), "http://localhost:3000")).toContain("> A different, long enough description.");
  });
});
