import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Install } from "@/components/sections/Install";
import { installData, POINTER_TEMPLATE } from "./install";
import { KitContentError } from "./kit/errors";
import { loadKitContent } from "./kit/load";
import { parseInstall } from "./kit/parse-install";
import { findSkillRelease, formatBytes, previewSkillRelease, ReleaseLookupError } from "./kit/release";
import type { KitContent, SkillRelease } from "./kit/schema";

/*
 * Spec 010. The download steps come with the next kit release, so most tests run on a copy of the real kit whose
 * README carries them (the wording here is test data; the real wording is the kit's). v0.1.0's README is checked too.
 */
const KIT = path.resolve(__dirname, "../../kit");
const REPO = "Fawwaz-GitHub/codebase-docs-kit";
const ASSET_URL = `https://github.com/${REPO}/releases/latest/download/codebase-docs.skill`;

const QUICKSTART = `## Quickstart (Claude Code)

**Option A: download the skill**

1. Download [\`codebase-docs.skill\`](${ASSET_URL}) from the latest release.
2. Unzip it into your skills folder:

   \`\`\`bash
   unzip codebase-docs.skill -d ~/.claude/skills/
   \`\`\`

   For one project only, unzip it into that project's \`.claude/skills/\` instead.
3. In your project, ask Claude:

   \`\`\`text
   Use the codebase-docs skill to set up the docs for this repo.
   \`\`\`

   It reads the repo and writes the files.

**Option B: install as a plugin** (updates with \`/plugin\`)

\`\`\`text
/plugin marketplace add ${REPO}
/plugin install codebase-docs@codebase-docs-kit
\`\`\`

## Claude app

Download [\`codebase-docs.skill\`](${ASSET_URL}) and add it as a skill in the Claude app.

## Not using Claude?

Start with \`PROJECT.md\`, then \`AGENTS.md\`. Then point \`.cursorrules\` to \`AGENTS.md\`, the way the [\`CLAUDE.md\`](x) template does.

## Your first 5 minutes

1. \`PROJECT.md\`: why the project exists.
2. \`AGENTS.md\`: the rules agents follow.
3. \`CLAUDE.md\`: one pointer to \`AGENTS.md\`.
4. \`DESIGN.md\`, if the project has a UI.

`;

/** The real README with its install sections replaced by `install` (everything from Quickstart to "What's in here"). */
const withInstall = (readme: string, install: string) => {
  const start = readme.indexOf("## Quickstart (Claude Code)");
  const end = readme.indexOf("## What's in here");
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return readme.slice(0, start) + install + readme.slice(end);
};
const realReadme = readFileSync(path.join(KIT, "README.md"), "utf8");
const readme = withInstall(realReadme, QUICKSTART);

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});
const kitCopy = (readmeText: string) => {
  const dir = mkdtempSync(path.join(tmpdir(), "kit-install-"));
  dirs.push(dir);
  cpSync(KIT, dir, { recursive: true, filter: (src) => path.basename(src) !== ".git" });
  writeFileSync(path.join(dir, "README.md"), readmeText);
  const git = (...args: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@test.invalid", ...args]);
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "kit copy");
  return dir;
};

const RELEASE: SkillRelease = {
  tag: "v0.2.0",
  pageUrl: `https://github.com/${REPO}/releases/tag/v0.2.0`,
  name: "codebase-docs.skill",
  url: `https://github.com/${REPO}/releases/download/v0.2.0/codebase-docs.skill`,
  size: 21786,
};

describe("parseInstall", () => {
  it("reads the pinned kit's download option (v0.2.0); the release itself comes from the build's lookup", () => {
    expect(parseInstall(realReadme)).not.toBeNull();
    expect(loadKitContent(KIT).install).toEqual(parseInstall(realReadme));
    expect(loadKitContent(KIT).skillRelease).toBeNull();
  });

  it("reads the steps, commands and lists exactly", () => {
    const install = parseInstall(readme)!;
    expect(install.asset).toBe("codebase-docs.skill");
    expect(install.steps).toHaveLength(3);
    expect(install.steps[0]!.text).toEqual([
      { kind: "text", value: "Download " },
      { kind: "code", value: "codebase-docs.skill" },
      { kind: "text", value: " from the latest release." },
    ]);
    expect(install.steps[1]!.code).toEqual({ lang: "bash", value: "unzip codebase-docs.skill -d ~/.claude/skills/" });
    expect(install.steps[1]!.notes).toHaveLength(1);
    expect(install.steps[2]!.code?.value).toBe("Use the codebase-docs skill to set up the docs for this repo.");
    expect(install.plugin.label).toBe("install as a plugin");
    expect(install.plugin.code.value).toBe(`/plugin marketplace add ${REPO}\n/plugin install codebase-docs@codebase-docs-kit`);
    expect(install.claudeApp.map((r) => r.value).join("")).toBe("Download codebase-docs.skill and add it as a skill in the Claude app.");
    expect(install.otherTools.filter((r) => r.kind === "code").map((r) => r.value)).toEqual([
      "PROJECT.md",
      "AGENTS.md",
      ".cursorrules",
      "AGENTS.md",
      "CLAUDE.md",
    ]);
    expect(install.firstMinutes.map((m) => m.file)).toEqual(["PROJECT.md", "AGENTS.md", "CLAUDE.md", "DESIGN.md"]);
    expect(install.firstMinutes[0]!.text).toEqual([{ kind: "text", value: "why the project exists." }]);
    expect(install.firstMinutes[3]!.text).toEqual([{ kind: "text", value: "if the project has a UI." }]);
  });

  it.each([
    ["a step without its command", QUICKSTART.replace(/ {3}```bash\n.*\n {3}```\n/, ""), /step 2 must show the command/],
    ["no asset link", QUICKSTART.replace(`[\`codebase-docs.skill\`](${ASSET_URL}) from`, "it from"), /step 1 must link the release asset/],
    ["a link text that isn't the asset", QUICKSTART.replace("[`codebase-docs.skill`](", "[the skill]("), /step 1 must link the release asset/],
    ["no prompt", QUICKSTART.replace(/ {3}```text\n {3}Use.*\n {3}```\n/, ""), /step 3 must show the prompt/],
    ["two steps", QUICKSTART.replace(/3\. In your project[\s\S]*?writes the files\.\n/, ""), /needs its 3 steps/],
    ["no plugin option", QUICKSTART.replace("**Option B: install as a plugin**", "**Option B: something else**"), /install as a plugin/],
    ["no Claude app section", QUICKSTART.replace("## Claude app", "## Claude desktop"), /"Claude app": section not found/],
    ["a checklist item without a file", QUICKSTART.replace("4. `DESIGN.md`, if", "4. A `DESIGN.md`, if"), /item 4 must start with a file name/],
  ])("throws on %s", (_name, text, message) => {
    expect(() => parseInstall(withInstall(realReadme, text))).toThrow(KitContentError);
    expect(() => parseInstall(withInstall(realReadme, text))).toThrow(message);
  });

  it("fails the load when the checklist names a file with no template", () => {
    const dir = kitCopy(withInstall(realReadme, QUICKSTART.replace("4. `DESIGN.md`", "4. `STYLE.md`")));
    expect(() => loadKitContent(dir)).toThrow(/names STYLE\.md, which isn't in/);
  });
});

describe("findSkillRelease", () => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const release = (assets: { name: string; browser_download_url: string; size: number }[], tag = "v0.2.0") => ({
    tag_name: tag,
    html_url: RELEASE.pageUrl,
    assets,
  });
  const asset = { name: "codebase-docs.skill", browser_download_url: RELEASE.url, size: RELEASE.size };
  const args = { repo: REPO, tag: "v0.2.0", asset: "codebase-docs.skill", token: "" };

  it("returns the asset of that tag's release, not latest", async () => {
    const urls: string[] = [];
    const found = await findSkillRelease({
      ...args,
      fetchImpl: async (url) => {
        urls.push(url);
        return json(release([{ name: "other.zip", browser_download_url: "https://example.invalid/o", size: 1 }, asset]));
      },
    });
    expect(found).toEqual(RELEASE);
    expect(urls).toEqual([`https://api.github.com/repos/${REPO}/releases/tags/v0.2.0`]);
  });

  it.each([
    ["no asset attached", async () => json(release([])), /has no codebase-docs\.skill attached \(assets: none\)/],
    ["no release for the tag", async () => json({ message: "Not Found" }, 404), /no published release tagged v0\.2\.0/],
    ["a rate limit", async () => json({}, 403), /rate limited\? set GITHUB_TOKEN/],
    ["a server error", async () => json({}, 502), /HTTP 502/],
    ["a network error", async () => Promise.reject(new Error("getaddrinfo ENOTFOUND")), /request failed \(getaddrinfo ENOTFOUND\)/],
    ["another tag", async () => json(release([asset], "v0.3.0")), /asked for v0\.2\.0, got v0\.3\.0/],
    ["an unexpected shape", async () => json({ tag_name: "v0.2.0" }), /unexpected response shape/],
  ])("throws on %s", async (_name, fetchImpl, message) => {
    await expect(findSkillRelease({ ...args, fetchImpl })).rejects.toThrow(ReleaseLookupError);
    await expect(findSkillRelease({ ...args, fetchImpl })).rejects.toThrow(message);
  });

  it("retries once without a bad token", async () => {
    const auth: (string | undefined)[] = [];
    const found = await findSkillRelease({
      ...args,
      token: "bad",
      fetchImpl: async (_url, init) => {
        const header = (init?.headers as Record<string, string>).Authorization;
        auth.push(header);
        return header ? json({}, 401) : json(release([asset]));
      },
    });
    expect(found.url).toBe(RELEASE.url);
    expect(auth).toEqual(["Bearer bad", undefined]);
  });

  it("takes a preview file only outside CI and Vercel", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "release-"));
    dirs.push(dir);
    const file = path.join(dir, "release.json");
    writeFileSync(file, JSON.stringify(RELEASE));
    expect(previewSkillRelease(file, {} as NodeJS.ProcessEnv)).toEqual(RELEASE);
    expect(() => previewSkillRelease(file, { CI: "true" } as unknown as NodeJS.ProcessEnv)).toThrow(/local previews only/);
    expect(() => previewSkillRelease(file, { VERCEL: "1" } as unknown as NodeJS.ProcessEnv)).toThrow(/local previews only/);
  });

  it("formats sizes as GitHub does", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(21786)).toBe("22 kB");
    expect(formatBytes(1_250_000)).toBe("1.3 MB");
  });
});

describe("installData and the section", () => {
  const content = (): KitContent => ({ ...loadKitContent(kitCopy(readme)), skillRelease: RELEASE });

  it("refuses to render before the kit has the download, or without the release", () => {
    expect(() => installData({ ...loadKitContent(KIT), install: null, skillRelease: RELEASE })).toThrow(/no download option yet/);
    expect(() => installData(loadKitContent(KIT))).toThrow(/no release asset/);
    expect(() => installData({ ...loadKitContent(kitCopy(readme)), skillRelease: null })).toThrow(/no release asset/);
  });

  it("links the templates the kit names and shows the pointer template exactly", () => {
    const c = content();
    const data = installData(c);
    expect(data.otherToolsTemplates).toEqual([
      { file: "PROJECT.md", href: "#templates/PROJECT.md" },
      { file: "AGENTS.md", href: "#templates/AGENTS.md" },
    ]);
    expect(data.pointer.body).toBe(c.templates.find((t) => t.fileName === POINTER_TEMPLATE)!.body);
    expect(data.firstMinutes.map((m) => m.href)).toEqual(["#templates/PROJECT.md", "#templates/AGENTS.md", "#templates/CLAUDE.md", "#templates/DESIGN.md"]);
    expect(data.firstMinutesTitle).toBe("Your first 5 minutes");
    expect(data.download).toEqual({ name: "codebase-docs.skill", url: RELEASE.url, tag: "v0.2.0", size: "22 kB" });
  });

  it("fails when the kit stops naming the pointer template", () => {
    const text = QUICKSTART.replace(", the way the [`CLAUDE.md`](x) template does", "");
    const c = { ...loadKitContent(kitCopy(withInstall(realReadme, text))), skillRelease: RELEASE };
    expect(() => installData(c)).toThrow(/no longer names the CLAUDE\.md template/);
  });

  it("renders the three tabs, the download and every command as the kit writes it", () => {
    const c = content();
    const html = renderToStaticMarkup(<Install data={installData(c)} />);
    expect(html).toContain('id="install"');
    expect(html.match(/<h2[ >]/g)).toHaveLength(1);
    expect(html).toContain(">Install the skill in 2 minutes</h2>");
    for (const id of ["install-claude-code", "install-claude-app", "install-other"]) expect(html).toContain(`id="tab-${id}"`);
    expect(html.match(new RegExp(`href="${RELEASE.url}"`, "g"))).toHaveLength(2);
    expect(html).toContain('download="codebase-docs.skill"');
    // every command and the prompt appear inside a <code> exactly as the kit has them (escaped for HTML)
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const codes = [...html.matchAll(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/g)].map((m) => m[1]);
    const install = c.install!;
    expect(codes).toEqual([
      esc(install.steps[1]!.code!.value),
      esc(install.steps[2]!.code!.value),
      esc(install.plugin.code.value),
      esc(c.templates.find((t) => t.fileName === "CLAUDE.md")!.body.trimEnd()),
    ]);
    expect(html).toContain('href="#templates/DESIGN.md"');
    // the ask step's note is left out on purpose (#how-it-works shows what the skill does)
    expect(html).not.toContain("It reads the repo and writes the files.");
    expect(html).toContain("For one project only");
  });
});
