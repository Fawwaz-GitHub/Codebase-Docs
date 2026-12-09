import { describe, expect, it } from "vitest";
import { FIVE_LAYERS } from "@/components/sections/Layers";
import { kitContent } from "@/content";
import { KitContentError } from "./kit/errors";
import { assertLayers, type Layer } from "./layers";

const swap = (i: number, patch: Partial<Layer>) => FIVE_LAYERS.map((l, j) => (j === i ? { ...l, ...patch } : l));

describe("five layers (spec 006)", () => {
  it("match the kit's guide", () => {
    expect(() => assertLayers(kitContent, FIVE_LAYERS)).not.toThrow();
  });
  it("fail on a renamed layer, a moved file, a missing layer or no files", () => {
    expect(() => assertLayers(kitContent, swap(0, { name: "Purpose" }))).toThrow(/layer 1 is "1. Why"/);
    expect(() => assertLayers(kitContent, swap(1, { files: ["AGENTS.md"] }))).toThrow(/under "What"/);
    expect(() => assertLayers(kitContent, FIVE_LAYERS.slice(0, 4))).toThrow(KitContentError);
    expect(() => assertLayers(kitContent, swap(4, { files: [] }))).toThrow(/no files/);
  });
  it("only layer 1 carries the callout", () => {
    expect(FIVE_LAYERS.filter((l) => l.callout).map((l) => l.n)).toEqual([1]);
  });
});
