import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { markdownViewLines } from "./html/markdown-view";
import { EXCERPTS, excerptOf, howItWorksData, PRINCIPLES, STEPS } from "./how-it-works";
import { KitContentError } from "./kit/errors";
import { loadKitContent } from "./kit/load";
import { parseExampleRuns } from "./kit/parse-runs";

/*
 * Spec 009. The Prompt and Files written columns come with the next kit release, so most tests run on a copy of the
 * real kit whose README carries them (the wording here is test data; the real wording is the kit's). The excerpts,
 * steps and principles are checked against the real files.
 */
const KIT = path.resolve(__dirname, "../../kit");
const README = (dir: string) => path.join(dir, "README.md");

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});
const kitCopy = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "kit-how-"));
  dirs.push(dir);
  cpSync(KIT, dir, { recursive: true, filter: (src) => path.basename(src) !== ".git" });
  const git = (...args: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@test.invalid", ...args]);
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "kit copy");
  return dir;
};

const ROWS = {
  setUp: "| [`examples/fitzone-booking/`](examples/fitzone-booking/) | **Set up**: a client project at kickoff. | Set up the docs. | `PROJECT.md`, `README.md`, `AGENTS.md` |",
  upgrade: "| [`examples/sunrise-dental/`](examples/sunrise-dental/) | **Phase upgrade**: a client project at handover. | Get the docs ready for handover. | `docs/HANDOVER.md`, `SECURITY.md` |",
  audit: "| [`examples/taskboard-audit/`](examples/taskboard-audit/) | **Audit**: a SaaS repo, and the resulting [`audit_report.md`](examples/taskboard-audit/audit_report.md). | Audit the docs. | `audit_report.md` |",
};

/** A kit copy whose README Examples table has the spec 009 columns and the given rows. */
function kitWithRuns(rows: string[] = [ROWS.setUp, ROWS.upgrade, ROWS.audit], header = "| Example | Shows | Prompt | Files written |\n|---|---|---|---|") {
  const dir = kitCopy();
  const source = readFileSync(README(dir), "utf8");
  const start = source.indexOf("| Example | Shows |");
  const end = source.indexOf("\n\n", start);
  writeFileSync(README(dir), source.slice(0, start) + header + "\n" + rows.join("\n") + source.slice(end));
  return dir;
}

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&");

describe("the pinned kit (v0.2.0)", () => {
  const content = loadKitContent(KIT);

  it("has the Prompt and Files written columns, so the section builds from it; without them it fails", () => {
    expect(content.exampleRuns).not.toBeNull();
    expect(howItWorksData(content).jobs.map((j) => j.job)).toEqual(["Set up", "Audit", "Phase upgrade"]);
    expect(() => howItWorksData({ ...content, exampleRuns: null })).toThrowError(/no Prompt and Files written columns/);
  });

  it("reads the skill's jobs in order", () => {
    expect(content.skill.jobs).toEqual(["Set up", "Audit", "Phase upgrade"]);
  });

  it("still says what every step and principle rests on", () => {
    for (const [job, steps] of Object.entries(STEPS)) {
      expect(content.skill.jobs).toContain(job);
      for (const step of steps) expect(content.skill.headings).toContain(step.source);
    }
    for (const p of PRINCIPLES) expect(content.skill.text).toContain(p.source);
  });
});

describe("the section follows the kit (spec 009)", () => {
  it("shows one tab per job, in the skill's order, whatever the README's row order", () => {
    const { jobs } = howItWorksData(loadKitContent(kitWithRuns()));
    expect(jobs.map((j) => j.job)).toEqual(["Set up", "Audit", "Phase upgrade"]);
    const audit = jobs[1];
    expect(audit.folder).toBe("examples/taskboard-audit/");
    expect(audit.prompt).toBe("Audit the docs.");
    expect(audit.files.map((f) => f.path)).toEqual(["audit_report.md"]);
    expect(audit.treeUrl).toMatch(/^https:\/\/github\.com\/Fawwaz-GitHub\/codebase-docs-kit\/tree\/[0-9a-f]{40}\/examples\/taskboard-audit$/);
    expect(audit.files[0].githubUrl).toMatch(/\/blob\/[0-9a-f]{40}\/examples\/taskboard-audit\/audit_report\.md$/);
    expect(audit.shows.map((r) => r.value).join("")).toBe("a SaaS repo, and the resulting audit_report.md.");
  });

  it.each(Object.keys(EXCERPTS))("the %s excerpt is whole lines of the real file, byte for byte", (job) => {
    const dir = kitWithRuns();
    const entry = howItWorksData(loadKitContent(dir)).jobs.find((j) => j.job === job)!;
    const lines = readFileSync(path.join(dir, entry.excerpt.path), "utf8").split("\n");
    const shown = entry.excerpt.text.split("\n");
    expect(shown.length).toBeLessThanOrEqual(EXCERPTS[job].maxLines);
    expect(lines.slice(entry.excerpt.startLine - 1, entry.excerpt.startLine - 1 + shown.length)).toEqual(shown);
    // what the terminal shows, tags removed, is those lines
    expect(markdownViewLines(entry.excerpt.text).map(stripTags)).toEqual(shown);
  });

  it("renders the excerpt's lines and links every file written", () => {
    const data = howItWorksData(loadKitContent(kitWithRuns()));
    const html = renderToStaticMarkup(<HowItWorks {...data} />);
    for (const job of data.jobs) {
      const lines = [...html.matchAll(/<span class="how__line">([\s\S]*?)\n<\/span>/g)].map((m) => stripTags(m[1]));
      expect(lines.join("\n")).toContain(job.excerpt.text);
      for (const file of job.files) expect(html).toContain(`href="${file.githubUrl}"`);
      expect(html).toContain(`href="${job.treeUrl}"`);
    }
    expect(html).toContain("What the skill does");
    for (const p of PRINCIPLES) expect(html).toContain(p.text.replace(/'/g, "&#x27;"));
  });

  it("fails on a file written that isn't in the example", () => {
    const dir = kitWithRuns([ROWS.setUp.replace("`AGENTS.md`", "`NOWHERE.md`"), ROWS.upgrade, ROWS.audit]);
    expect(() => loadKitContent(dir)).toThrowError(/examples\/fitzone-booking\/NOWHERE\.md/);
  });

  it("fails on a job the skill doesn't have, or a job with no example", () => {
    expect(() => loadKitContent(kitWithRuns([ROWS.setUp.replace("**Set up**", "**Migrate**"), ROWS.upgrade, ROWS.audit]))).toThrowError(
      /job "Migrate"/,
    );
    expect(() => howItWorksData(loadKitContent(kitWithRuns([ROWS.setUp, ROWS.audit])))).toThrowError(/shows "Phase upgrade"/);
  });

  it("fails when the excerpt's file isn't among the files written", () => {
    const dir = kitWithRuns([ROWS.setUp.replace("`PROJECT.md`, ", ""), ROWS.upgrade, ROWS.audit]);
    expect(() => howItWorksData(loadKitContent(dir))).toThrowError(/quotes PROJECT\.md/);
  });

  it("fails when SKILL.md drops a heading a step rests on, or a phrase a principle rests on", () => {
    const dir = kitWithRuns();
    const skill = path.join(dir, "skills/codebase-docs/SKILL.md");
    const original = readFileSync(skill, "utf8");
    writeFileSync(skill, original.replace("## Phase upgrades", "## Moving on"));
    expect(() => howItWorksData(loadKitContent(dir))).toThrowError(/heading "Phase upgrades"/);
    writeFileSync(skill, original.replace("never invent it", "don't make it up"));
    expect(() => howItWorksData(loadKitContent(dir))).toThrowError(/Never invents facts/);
  });
});

describe("the README's Examples table", () => {
  const table = (header: string, row: string) => `# Kit\n\n## Examples\n\n${header}\n${row}\n`;

  it("is null in its v0.1.0 shape and fails on any other", () => {
    expect(parseExampleRuns(table("| Example | Shows |\n|---|---|", "| `examples/a/` | **Set up**: x. |"))).toBeNull();
    expect(() => parseExampleRuns(table("| Example | Shows | Prompt |\n|---|---|---|", "| `examples/a/` | **Set up**: x. | y |"))).toThrowError(
      KitContentError,
    );
  });

  it("needs a folder, a bold job, a prompt and files inside the folder", () => {
    const h = "| Example | Shows | Prompt | Files written |\n|---|---|---|---|";
    expect(() => parseExampleRuns(table(h, "| `examples/a` | **Set up**: x. | y | `A.md` |"))).toThrowError(/folder under examples/);
    expect(() => parseExampleRuns(table(h, "| `examples/a/` | Set up: x. | y | `A.md` |"))).toThrowError(/job in bold/);
    expect(() => parseExampleRuns(table(h, "| `examples/a/` | **Set up**: x. |  | `A.md` |"))).toThrowError(/no prompt/);
    expect(() => parseExampleRuns(table(h, "| `examples/a/` | **Set up**: x. | y | `../A.md` |"))).toThrowError(/inside the example/);
    expect(parseExampleRuns(table(h, "| `examples/a/` | **Set up**: x. | y | `A.md`, `docs/B.md` |"))).toEqual([
      { job: "Set up", folder: "examples/a/", shows: [{ kind: "text", value: "x." }], prompt: "y", files: ["A.md", "docs/B.md"] },
    ]);
  });
});

describe("excerptOf", () => {
  const body = "# T\n\nOne.\n\n## A\nline a1\nline a2\n\n## B\nb1\n";

  it("takes whole lines from the top or a heading, cut back to a blank line at the limit", () => {
    expect(excerptOf(body, { from: null, maxLines: 4 }, "x")).toEqual({ text: "# T\n\nOne.", startLine: 1, moreLines: 6 });
    expect(excerptOf(body, { from: "A", maxLines: 20 }, "x")).toEqual({ text: "## A\nline a1\nline a2\n\n## B\nb1", startLine: 5, moreLines: 0 });
    expect(excerptOf(body, { from: "A", maxLines: 4 }, "x").text).toBe("## A\nline a1\nline a2");
  });

  it("fails on a heading the file doesn't have", () => {
    expect(() => excerptOf(body, { from: "Missing", maxLines: 4 }, "f.md")).toThrowError(/f\.md: no heading "Missing"/);
  });
});
