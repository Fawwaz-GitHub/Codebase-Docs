import { describe, expect, it } from "vitest";
import { kitContent } from ".";
import { PROBLEM_CARDS } from "@/components/sections/Problem";
import { assertKitPaths } from "./kit-paths";

describe("assertKitPaths", () => {
  it("passes for the problem cards on the real kit", () => {
    expect(() => assertKitPaths(kitContent, PROBLEM_CARDS, "test")).not.toThrow();
  });

  it("fails on a path selection.md doesn't place", () => {
    expect(() => assertKitPaths(kitContent, [{ path: "docs/adr/", template: "adr" }], "test")).toThrowError(/names docs\/adr\//);
  });

  it("fails on a missing template", () => {
    expect(() => assertKitPaths(kitContent, [{ path: "PROJECT.md", template: "project" }], "test")).toThrowError(/template "project"/);
  });

  it("fails when a named heading goes", () => {
    const content = structuredClone(kitContent);
    const agents = content.templates.find((t) => t.slug === "agents-md")!;
    agents.body = agents.body.replace(/^## Guardrails/m, "## Rules");
    expect(() => assertKitPaths(content, [{ path: "AGENTS.md", template: "agents-md", heading: "Guardrails" }], "test")).toThrowError(/"Guardrails" section/);
  });
});
