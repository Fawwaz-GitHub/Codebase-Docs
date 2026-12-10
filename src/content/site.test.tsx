import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Closing } from "@/components/sections/Closing";
import { loadKitContent } from "./kit/load";
import { checkKitRelease, compareTags } from "./kit/release";
import type { KitContent } from "./kit/schema";
import { closingData, SITE } from "./site";

/* Spec 013: the close and footer. Kit links and the version come from the kit at the pinned commit; the release lookup
   only ever warns. */
const KIT = path.resolve(__dirname, "../../kit");
const content = loadKitContent(KIT);
const REPO = "Fawwaz-GitHub/codebase-docs-kit";
const RELEASE_URL = `https://github.com/${REPO}/releases/tag/v${content.kit.version}`;
const withRelease = (c: KitContent = content): KitContent => ({ ...c, kitRelease: { tag: `v${c.kit.version}`, url: RELEASE_URL } });

const dirs: string[] = [];
afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

function kitCopy(remove?: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), "kit-site-"));
  dirs.push(dir);
  cpSync(KIT, dir, { recursive: true, filter: (src) => path.basename(src) !== ".git" });
  if (remove) rmSync(path.join(dir, remove), { recursive: true, force: true });
  const git = (...args: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@test.invalid", ...args]);
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "kit copy");
  return dir;
}

describe("the kit's folders (loader)", () => {
  it("links templates and examples at the pinned commit", () => {
    expect(content.folders.templates).toBe(`https://github.com/${REPO}/tree/${content.kit.commit}/skills/codebase-docs/templates`);
    expect(content.folders.examples).toBe(`https://github.com/${REPO}/tree/${content.kit.commit}/examples`);
  });

  it("fails the build when the examples folder is gone", () => {
    // v0.2.0's README names example files, so whichever examples check runs first fails the build
    expect(() => loadKitContent(kitCopy("examples"))).toThrow(/examples(\/|: )/);
  });

  it("follows the checkout's commit, not a typed one", () => {
    const copy = loadKitContent(kitCopy());
    expect(copy.kit.commit).not.toBe(content.kit.commit);
    expect(closingData(copy).kitLinks.find((l) => l.label === "Examples")!.href).toContain(`/tree/${copy.kit.commit}/examples`);
  });
});

describe("closingData", () => {
  it("builds every kit link from the kit, in the order asked", () => {
    const d = closingData(content);
    expect(d.kitLinks.map((l) => l.label)).toEqual(["Guide", "Templates", "Examples", "GitHub", `${content.kit.license} License`]);
    expect(d.kitLinks.map((l) => l.label).at(-1)).toBe("MIT License");
    for (const link of d.kitLinks) expect(link.href.startsWith(content.kit.repoUrl)).toBe(true);
    expect(d.kitLinks[0]!.href).toContain(`/blob/${content.kit.commit}/guide/`);
    expect(d.kitLinks[4]!.href).toBe(`${content.kit.repoUrl}/blob/${content.kit.commit}/LICENSE`);
    expect(d.star).toEqual({ label: "Star on GitHub", href: content.kit.repoUrl });
    expect(d.line).toBe("Free and open source, MIT licensed.");
  });

  it("shows the pinned version, linked only when its release was found", () => {
    expect(closingData(content).version).toEqual({ label: `Kit version v${content.kit.version}`, href: null });
    expect(closingData(withRelease()).version).toEqual({ label: `Kit version v${content.kit.version}`, href: RELEASE_URL });
    expect(() => closingData({ ...content, kitRelease: { tag: "v9.9.9", url: RELEASE_URL } })).toThrow(/isn't the pinned version/);
  });

  it("keeps the close's h2 and the lede to 8 words", () => {
    expect(SITE.close.heading.split(/\s+/).length).toBeLessThanOrEqual(8);
    expect(SITE.lede.split(/\s+/).length).toBeLessThanOrEqual(8);
  });
});

describe("<Closing>", () => {
  const html = renderToStaticMarkup(<Closing data={closingData(withRelease())} />);

  it("is one footer landmark with one h2, one primary button and the star link", () => {
    expect(html.match(/<footer/g)).toHaveLength(1);
    expect(html).toContain(`<footer class="footer closing" id="get-started"`);
    expect(html.match(/<h2/g)).toHaveLength(1);
    expect(html).toContain("Give your agent the context it&#x27;s missing.");
    expect(html.match(/class="btn /g)).toHaveLength(1);
    expect(html).toMatch(/<a class="btn btn--primary btn--xl btn--wide" href="#install" data-track="install" data-track-from="close">Install the skill/);
    expect(html).toContain(`<a class="link" href="${content.kit.repoUrl}" data-track="github" data-track-from="close">Star on GitHub</a>`);
    expect(html).not.toContain("target=");
  });

  it("carries the version, the PROJECT.md line, the maker and the credits last", () => {
    expect(html).toContain(`<a class="m-link m-link--bare" href="${RELEASE_URL}" data-kit-version="true">Kit version v${content.kit.version}</a>`);
    expect(html).toContain(`<a class="m-link m-link--bare" href="${SITE.projectMdUrl}">read its <code class="file">PROJECT.md</code></a>`);
    expect(SITE.projectMdUrl).toBe("https://github.com/Fawwaz-GitHub/Codebase-Docs/blob/HEAD/PROJECT.md");
    expect(html).toContain('<a class="m-link m-link--bare closing__maker" href="https://fawwaz.co.in">Made by Mohammed Fawwaz</a>');
    expect(html).toMatch(/<a class="credits m-link m-link--bare" href="https:\/\/lucide.dev">Icons: Lucide \(ISC\)<\/a><\/div>/);
  });

  it("shows the version as text when the release wasn't found", () => {
    expect(renderToStaticMarkup(<Closing data={closingData(content)} />)).toContain(`<span data-kit-version="true">Kit version v${content.kit.version}</span>`);
  });
});

describe("checkKitRelease", () => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const page = (tag: string) => ({ tag_name: tag, html_url: `https://github.com/${REPO}/releases/tag/${tag}` });
  const fake = (pinned: () => Promise<Response>, latest: () => Promise<Response>) => async (url: string) =>
    url.endsWith("/releases/latest") ? latest() : pinned();
  const args = { repo: REPO, version: "0.1.0", token: "" };

  it("is quiet when the pinned version is the latest release", async () => {
    const urls: string[] = [];
    const r = await checkKitRelease({
      ...args,
      fetchImpl: async (url) => {
        urls.push(url);
        return json(page("v0.1.0"));
      },
    });
    expect(r).toEqual({ pinned: { tag: "v0.1.0", url: page("v0.1.0").html_url }, latest: "v0.1.0", warnings: [] });
    expect(urls).toEqual([`https://api.github.com/repos/${REPO}/releases/tags/v0.1.0`, `https://api.github.com/repos/${REPO}/releases/latest`]);
  });

  it("keeps the pinned version and warns to bump when a newer release exists", async () => {
    const r = await checkKitRelease({ ...args, fetchImpl: fake(async () => json(page("v0.1.0")), async () => json(page("v0.2.0"))) });
    expect(r.pinned?.tag).toBe("v0.1.0");
    expect(r.latest).toBe("v0.2.0");
    expect(r.warnings).toEqual([expect.stringMatching(/released v0\.2\.0; the site still describes v0\.1\.0: bump the submodule/)]);
  });

  it.each([
    ["no release for the pinned tag", async () => json({}, 404), /no published release tagged v0\.1\.0/],
    ["a rate limit", async () => json({}, 403), /rate limited\? set GITHUB_TOKEN/],
    ["a network error", async () => Promise.reject(new Error("getaddrinfo ENOTFOUND")), /request failed \(getaddrinfo ENOTFOUND\)/],
    ["an unexpected shape", async () => json({ tag_name: "v0.1.0" }), /unexpected response shape/],
  ])("warns, never throws, on %s", async (_name, pinned, message) => {
    const r = await checkKitRelease({ ...args, fetchImpl: fake(pinned, async () => json(page("v0.1.0"))) });
    expect(r.pinned).toBeNull();
    expect(r.warnings).toEqual([expect.stringMatching(message)]);
  });

  it("warns when the latest lookup fails, keeping the pinned link", async () => {
    const r = await checkKitRelease({ ...args, fetchImpl: fake(async () => json(page("v0.1.0")), async () => json({}, 502)) });
    expect(r.pinned?.tag).toBe("v0.1.0");
    expect(r.warnings).toEqual([expect.stringMatching(/latest release: HTTP 502/)]);
  });

  it("retries once without a bad token", async () => {
    const auth: (string | undefined)[] = [];
    const r = await checkKitRelease({
      ...args,
      token: "bad",
      fetchImpl: async (_url, init) => {
        const header = (init?.headers as Record<string, string>).Authorization;
        auth.push(header);
        return header ? json({}, 401) : json(page("v0.1.0"));
      },
    });
    expect(r.warnings).toEqual([]);
    expect(auth).toEqual(["Bearer bad", undefined, "Bearer bad", undefined]);
  });
});

describe("compareTags", () => {
  it("compares numerically", () => {
    expect(compareTags("v0.10.0", "v0.9.0")).toBeGreaterThan(0);
    expect(compareTags("v0.1.0", "v0.1.0")).toBe(0);
    expect(compareTags("v1.0.0", "v1.0.1")).toBeLessThan(0);
  });
});
