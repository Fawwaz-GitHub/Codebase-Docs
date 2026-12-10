import { describe, expect, it } from "vitest";
import { metadata } from "@/app/layout";
import { kitContent } from "@/content";
import { HERO_HEADLINE } from "./hero";
import { alt, shareImage, size } from "@/og/share-image";

/* Spec 014: the page's metadata and share card. */
describe("metadata", () => {
  it("has the title, the kit's own description, a canonical URL and the share card", () => {
    expect(metadata.title).toBe("codebase-docs-kit: Markdown docs for AI coding agents");
    expect(metadata.description).toBe(kitContent.kit.description);
    expect(metadata.alternates?.canonical).toBe("/");
    expect(String(metadata.metadataBase)).toBe("http://localhost:3000/");
    expect(JSON.stringify(metadata.openGraph)).toContain('"url":"/og.png"');
    expect(JSON.stringify(metadata.twitter)).toContain('"card":"summary_large_image"');
  });
});

describe("the share image", () => {
  it("is 1200×630 and carries the hero's h1", () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(alt.startsWith(HERO_HEADLINE)).toBe(true);
  });

  it("draws a PNG at build, with no network", async () => {
    const res = shareImage();
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(Array.from(bytes.slice(1, 4)).map((b) => String.fromCharCode(b)).join("")).toBe("PNG");
  }, 30_000);
});
