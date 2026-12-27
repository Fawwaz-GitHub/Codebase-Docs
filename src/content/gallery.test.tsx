import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { MarkdownView, Templates } from "@/components/sections/Templates";
import { galleryData, templateHref } from "./gallery";
import { type ExampleView, kitFileHref, templateViewHref, writeKitFiles } from "./kit/kit-files";
import { loadKitContent } from "./kit/load";
import { TEMPLATES_DIR } from "./kit/parse-template";
import type { KitContent } from "./kit/schema";
import { highlightMarkdown, joinTokens } from "./markdown-highlight";
import { templateNavGroups } from "./templates-nav";

/*
 * Spec 008. The byte-for-byte rule: what Copy writes, what the Markdown view shows and what Download saves are the
 * kit file itself, compared as bytes. The gallery's Why lines and the examples table come with the next kit release,
 * so the gallery-shaped tests give the real templates a stand-in Why and run on kit copies.
 */
const KIT = path.resolve(__dirname, "../../kit");
const templateFiles = readdirSync(path.join(KIT, TEMPLATES_DIR)).filter((f) => f.endsWith(".md"));
const bytes = (file: string) => readFileSync(file);
const decode = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&");

/** The real kit with a stand-in Why on every row and no examples (the v0.1.0 shape lacks both). */
function withWhy(content: KitContent): KitContent {
  return {
    ...content,
    examples: content.examples ?? [],
    selection: {
      ...content.selection,
      filesByPhase: content.selection.filesByPhase.map((p) => ({
        ...p,
        rules: p.rules.map((r) => ({ ...r, why: r.why ?? [{ kind: "text" as const, value: "Stand-in why." }] })),
      })),
    },
  };
}

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});
const kitCopy = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "kit-gallery-"));
  dirs.push(dir);
  cpSync(KIT, dir, { recursive: true, filter: (src) => path.basename(src) !== ".git" });
  // a commit of its own, so the loader can read a commit id as it does for the submodule
  const git = (...args: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@test.invalid", ...args]);
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "kit copy");
  return dir;
};

describe("byte for byte (spec 008)", () => {
  const entries = galleryData(withWhy(loadKitContent(KIT)));

  it("lists every template in the kit", () => {
    expect(entries.map((e) => e.fileName).sort()).toEqual([...templateFiles].sort());
  });

  it.each(templateFiles)("Copy hands over %s exactly", (file) => {
    const entry = entries.find((e) => e.fileName === file)!;
    expect(Buffer.from(entry.template.body, "utf8").equals(bytes(path.join(KIT, TEMPLATES_DIR, file)))).toBe(true);
  });

  it.each(templateFiles)("the Markdown view of %s is the file", (file) => {
    const entry = entries.find((e) => e.fileName === file)!;
    const shown = decode(renderToStaticMarkup(<MarkdownView body={entry.template.body} label={file} />));
    expect(Buffer.from(shown, "utf8").equals(bytes(path.join(KIT, TEMPLATES_DIR, file)))).toBe(true);
  });

  it("Download .md serves byte copies of every template", () => {
    const out = mkdtempSync(path.join(tmpdir(), "kit-files-"));
    dirs.push(out);
    const content = loadKitContent(KIT);
    writeKitFiles(content, KIT, out);
    for (const entry of galleryData(withWhy(content))) {
      const copy = path.join(out, entry.template.download.replace(/^\/kit-files\//, ""));
      expect(bytes(copy).equals(bytes(path.join(KIT, entry.template.kitPath)))).toBe(true);
    }
  });

  it("filled examples are copied, viewed and downloaded exactly too", () => {
    const dir = kitCopy();
    appendFileSync(
      path.join(dir, "README.md"),
      "\n### Filled examples by template\n\n| Template | Example file |\n|---|---|\n| `HANDOVER.md` | [`examples/sunrise-dental/docs/HANDOVER.md`](examples/sunrise-dental/docs/HANDOVER.md) |\n",
    );
    const content = loadKitContent(dir);
    const entry = galleryData(withWhy(content)).find((e) => e.fileName === "HANDOVER.md")!;
    const source = bytes(path.join(dir, "examples/sunrise-dental/docs/HANDOVER.md"));
    expect(entry.example).toMatchObject({ folder: "sunrise-dental", relPath: "docs/HANDOVER.md" });
    expect(Buffer.from(entry.example!.body, "utf8").equals(source)).toBe(true);
    const out = mkdtempSync(path.join(tmpdir(), "kit-files-"));
    dirs.push(out);
    writeKitFiles(content, dir, out);
    expect(bytes(path.join(out, entry.example!.download.replace(/^\/kit-files\//, ""))).equals(source)).toBe(true);
    // The page loads the example's views on demand: Copy writes `text`, the Markdown tab shows `markdown`.
    expect(entry.example!.views).toBe("/kit-files/views/HANDOVER.md.json");
    const view = JSON.parse(readFileSync(path.join(out, "views/HANDOVER.md.json"), "utf8")) as ExampleView;
    expect(Buffer.from(view.text, "utf8").equals(source)).toBe(true);
    expect(Buffer.from(decode(view.markdown), "utf8").equals(source)).toBe(true);
    expect(view.rendered).toMatch(/^<h4[ >]/);
  });
});

describe("the gallery follows the kit", () => {
  it("shows a new template with no site change", () => {
    const dir = kitCopy();
    writeFileSync(path.join(dir, TEMPLATES_DIR, "TESTING.md"), "# TESTING.md\n\nHow we test.\n");
    // selection.md already places docs/TESTING.md, so the new template is matched with no other change
    const entries = galleryData(withWhy(loadKitContent(dir)));
    expect(entries.find((e) => e.fileName === "TESTING.md")).toMatchObject({ href: "#templates/TESTING.md", path: "docs/TESTING.md" });
  });

  it("fails, naming the file, when selection.md doesn't place a template", () => {
    const dir = kitCopy();
    writeFileSync(path.join(dir, TEMPLATES_DIR, "ROADMAP.md"), "# ROADMAP.md\n");
    expect(() => galleryData(withWhy(loadKitContent(dir)))).toThrowError(/ROADMAP\.md/);
  });

  it("fails on an examples table naming a missing file or an unchanged template", () => {
    const dir = kitCopy();
    const readme = path.join(dir, "README.md");
    // drop the kit's own table (v0.2.0 has one) so only the broken one below is read
    const base = readFileSync(readme, "utf8").replace(/### Filled examples by template[\s\S]*?(?=\n## )/, "");
    const table = (row: string) => `${base}\n### Filled examples by template\n\n| Template | Example file |\n|---|---|\n${row}\n`;
    writeFileSync(readme, table("| `AGENTS.md` | `examples/nowhere/AGENTS.md` |"));
    expect(() => loadKitContent(dir)).toThrowError(/examples\/nowhere\/AGENTS\.md/);
    writeFileSync(readme, table("| `spec.md` | `examples/fitzone-booking/docs/specs/_template.md` |"));
    expect(() => loadKitContent(dir)).toThrowError(/unchanged/);
  });

  it("builds from the pinned kit (v0.2.0): every template has its Why and its place", () => {
    const entries = galleryData(loadKitContent(KIT));
    expect(entries).toHaveLength(10);
    for (const e of entries) expect(e.why, e.fileName).toBeTruthy();
  });

  it("orders templates as selection.md places them, PROJECT.md first", () => {
    const entries = galleryData(withWhy(loadKitContent(KIT)));
    expect(entries[0].fileName).toBe("PROJECT.md");
    expect(entries.find((e) => e.fileName === "adr.md")?.path).toBe("docs/decisions/NNNN-title.md");
  });

  it("links every template the same way across the page (G8)", () => {
    const content = loadKitContent(KIT);
    const hrefs = templateNavGroups(content).flatMap((g) => g.links.map((l) => l.href));
    expect(hrefs).toContain(templateHref("AGENTS.md"));
    expect(hrefs.every((h) => h.startsWith("#templates/"))).toBe(true);
    expect(kitFileHref(`${TEMPLATES_DIR}/adr.md`)).toBe("/kit-files/templates/adr.md");
  });
});

describe("markdown highlighter", () => {
  it.each(templateFiles)("round-trips %s", (file) => {
    const source = readFileSync(path.join(KIT, TEMPLATES_DIR, file), "utf8");
    expect(joinTokens(highlightMarkdown(source))).toBe(source);
  });

  it("labels the kinds a template uses", () => {
    const lines = highlightMarkdown(
      "# Title\n- [ ] **Bold** `a.md` and [link](x) <Name> TODO: fill\n> quote\n| a | b |\n|---|---|\n```sh\n# not a heading\n```\n<!-- open\nstill -->after\n---",
    );
    const kinds = (i: number) => lines[i].map((t) => t.kind).filter((k) => k !== "text");
    expect(kinds(0)).toEqual(["heading"]);
    expect(kinds(1)).toEqual(["marker", "strong", "code", "link", "placeholder", "todo"]);
    expect(kinds(2)).toEqual(["marker"]);
    expect(kinds(3)).toEqual(["pipe", "pipe", "pipe"]);
    expect(kinds(4)).toEqual(["rule"]);
    expect(kinds(6)).toEqual(["fence"]);
    expect(kinds(8)).toEqual(["comment"]);
    expect(kinds(9)).toEqual(["comment"]);
    expect(kinds(10)).toEqual(["rule"]);
  });

  it("keeps HTML as text in the view", () => {
    const html = renderToStaticMarkup(<MarkdownView body={"<script>alert(1)</script>\n"} label="x" />);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("the gallery loads templates when opened (spec 008, 2026-12-10)", () => {
  const content = loadKitContent(path.resolve(__dirname, "../../kit"));
  const entries = galleryData(content);
  const html = renderToStaticMarkup(<Templates entries={entries} />);
  const article = (file: string) => {
    const start = html.indexOf(`id="templates/${file}"`);
    return html.slice(start, html.indexOf("</article>", start));
  };

  it("carries only the first template's views; the rest name their prebuilt views and link to GitHub", () => {
    const [first, ...rest] = entries;
    expect(article(first.fileName)).not.toContain("data-template-src");
    expect(article(first.fileName)).not.toContain("tpl__wait");
    for (const e of rest) {
      const a = article(e.fileName);
      expect(a).toContain(`data-template-src="${templateViewHref(e.fileName)}"`);
      expect(a).toContain(`href="${e.template.githubUrl}">${e.fileName} on GitHub</a>`);
      expect(a.match(/data-template-pane=/g)).toHaveLength(2);
    }
  });

  it("writes a view for every template, with the file's exact text", () => {
    const out = mkdtempSync(path.join(tmpdir(), "kit-files-views-"));
    try {
      writeKitFiles(content, path.resolve(__dirname, "../../kit"), out);
      for (const e of entries) {
        const view = JSON.parse(readFileSync(path.join(out, templateViewHref(e.fileName).slice("/kit-files/".length)), "utf8")) as ExampleView;
        expect(view.text).toBe(e.template.body);
        expect(view.markdown.length).toBeGreaterThan(0);
        expect(view.rendered.length).toBeGreaterThan(0);
      }
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
});
