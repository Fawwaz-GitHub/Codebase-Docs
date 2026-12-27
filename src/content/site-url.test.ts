import { describe, expect, it } from "vitest";
import { normaliseOrigin, siteTarget } from "./site-url";

describe("siteTarget (spec 014, L3)", () => {
  it("requires SITE_URL in a Vercel production build", () => {
    expect(() => siteTarget({ VERCEL_ENV: "production" })).toThrow(/SITE_URL is required/);
    expect(siteTarget({ VERCEL_ENV: "production", SITE_URL: "https://docs.example.com/" })).toEqual({ origin: "https://docs.example.com", indexable: true, production: true });
  });

  it("uses the preview's own URL, noindex", () => {
    expect(siteTarget({ VERCEL_ENV: "preview", VERCEL_URL: "site-abc.vercel.app", SITE_URL: "https://docs.example.com" })).toEqual({ origin: "https://site-abc.vercel.app", indexable: false, production: false });
  });

  it("falls back to localhost locally and in tests", () => {
    expect(siteTarget({})).toEqual({ origin: "http://localhost:3000", indexable: true, production: false });
    expect(siteTarget({ SITE_URL: "https://docs.example.com" }).origin).toBe("https://docs.example.com");
  });

  it("refuses a path, a query or a non-http URL", () => {
    expect(() => normaliseOrigin("https://example.com/docs")).toThrow(/no path/);
    expect(() => normaliseOrigin("https://example.com/?a=1")).toThrow(/no path/);
    expect(() => normaliseOrigin("ftp://example.com")).toThrow(/http/);
    expect(() => normaliseOrigin("example")).toThrow(/isn't a URL/);
  });
});
