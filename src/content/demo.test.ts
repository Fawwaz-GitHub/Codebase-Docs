import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { kitContent } from ".";
import type { BeforeAfterData } from "./before-after";
import { canClaimReal, checkBeforeAfter, demoComplete, loadDemo, pngSize } from "./demo";

/** The first 24 bytes of a PNG: signature + IHDR length/type + width + height (a test fixture, no picture). */
const pngHeader = (w: number, h: number) => {
  const b = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]).copy(b, 0);
  b.write("IHDR", 12, "latin1");
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
};

let dir = "";
const fresh = (files: Record<string, string | Buffer>) => {
  dir = mkdtempSync(path.join(tmpdir(), "demo-"));
  for (const [name, body] of Object.entries(files)) writeFileSync(path.join(dir, name), body);
  return loadDemo(dir);
};
afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  dir = "";
  vi.restoreAllMocks();
});

const data = (over: Partial<BeforeAfterData> = {}): BeforeAfterData => ({ transcriptsUrl: null, prompt: null, annotations: [], ...over });
const full = { "before.png": pngHeader(1600, 1000), "after.png": pngHeader(1600, 1000), "before-snippets.md": "# a\n", "after-snippets.md": "b\n" };

describe("loadDemo", () => {
  it("returns nulls for an empty folder", () => {
    const demo = fresh({});
    expect(demo.before).toEqual({ image: null, snippets: null });
    expect(demoComplete(demo, data())).toBe(false);
  });

  it("reads PNG sizes and parses snippets", () => {
    const demo = fresh(full);
    expect(demo.after.image).toEqual({ src: "/demo/after.png", width: 1600, height: 1000 });
    expect(demo.before.snippets?.children[0].type).toBe("heading");
    expect(canClaimReal(demo, data())).toBe(false);
    expect(canClaimReal(demo, data({ transcriptsUrl: "https://example.com/t" }))).toBe(true);
  });

  it("rejects a file that isn't a PNG", () => {
    expect(() => pngSize(Buffer.from("not a png at all, really"), "before.png")).toThrowError(/isn't a PNG/);
  });
});

describe("checkBeforeAfter", () => {
  const ann = { n: 1, panel: "after" as const, x: 50, y: 50, text: "Non-goal respected", file: "PROJECT.md" };
  const quiet = () => vi.spyOn(console, "warn").mockImplementation(() => {});

  it("passes a complete demo", () => {
    expect(() => checkBeforeAfter(fresh(full), data({ transcriptsUrl: "/transcripts", annotations: [ann] }), kitContent, true)).not.toThrow();
  });

  it("only warns about placeholders by default", () => {
    const warn = quiet();
    checkBeforeAfter(fresh({}), data(), kitContent, false);
    expect(warn.mock.calls[0][0]).toMatch(/before\.png, before-snippets\.md, after\.png, after-snippets\.md, transcriptsUrl/);
  });

  it("fails on placeholders with DEMO_REQUIRED", () => {
    expect(() => checkBeforeAfter(fresh({}), data(), kitContent, true)).toThrowError(/DEMO_REQUIRED=1 but placeholders remain/);
  });

  it.each([
    [{ ...ann, n: 0 }, /whole number/],
    [{ ...ann, x: 120 }, /x=120 must be 0–100/],
    [{ ...ann, text: " " }, /has no text/],
    [{ ...ann, file: "docs/adr/0001.md" }, /doesn't place/],
  ])("fails on a bad annotation %#", (a, msg) => {
    quiet();
    expect(() => checkBeforeAfter(fresh(full), data({ annotations: [a] }), kitContent, false)).toThrowError(msg);
  });

  it("fails on duplicate numbers and on a missing screenshot", () => {
    quiet();
    expect(() => checkBeforeAfter(fresh(full), data({ annotations: [ann, { ...ann, panel: "before" }] }), kitContent, false)).toThrowError(/two annotations are numbered 1/);
    expect(() => checkBeforeAfter(fresh({}), data({ annotations: [ann] }), kitContent, false)).toThrowError(/after\.png, which isn't/);
  });

  it("fails on a bad transcripts link", () => {
    quiet();
    for (const url of ["http://x.com", "javascript:alert(1)", "//evil.com"]) {
      expect(() => checkBeforeAfter(fresh(full), data({ transcriptsUrl: url }), kitContent, false)).toThrowError(/transcriptsUrl/);
    }
  });
});
