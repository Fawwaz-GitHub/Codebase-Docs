import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Root } from "mdast";
import type { BeforeAfterData, Panel } from "./before-after";
import { kitPlaces } from "./kit-paths";
import { parseMarkdown } from "./kit/markdown";
import type { KitContent } from "./kit/schema";

/**
 * The before/after section's media (spec 005): the maintainer's real outputs in public/demo/.
 * Build-time only (Node). A missing file is null, and the section shows a labelled placeholder for it;
 * nothing here ever makes up an output.
 */

export interface DemoImage {
  /** Site path, e.g. "/demo/before.png". */
  src: string;
  width: number;
  height: number;
}

export interface DemoPanel {
  image: DemoImage | null;
  /** The output as text (mdast), from <panel>-snippets.md. */
  snippets: Root | null;
}

export type Demo = Record<Panel, DemoPanel>;

export const DEMO_DIR = path.resolve(process.cwd(), "public/demo");
export const PANELS: readonly Panel[] = ["before", "after"];

export class DemoError extends Error {
  constructor(message: string) {
    super(`before/after (spec 005): ${message}`);
    this.name = "DemoError";
  }
}

/** Width and height from a PNG's IHDR chunk. */
export function pngSize(bytes: Uint8Array, name: string): { width: number; height: number } {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const ihdr = String.fromCharCode(...bytes.slice(12, 16));
  if (bytes.length < 24 || sig.some((b, i) => bytes[i] !== b) || ihdr !== "IHDR") {
    throw new DemoError(`public/demo/${name} isn't a PNG`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

export function loadDemo(dir = DEMO_DIR): Demo {
  const panel = (name: Panel): DemoPanel => {
    const png = path.join(dir, `${name}.png`);
    const md = path.join(dir, `${name}-snippets.md`);
    return {
      image: existsSync(png) ? { src: `/demo/${name}.png`, ...pngSize(readFileSync(png), `${name}.png`) } : null,
      snippets: existsSync(md) ? parseMarkdown(readFileSync(md, "utf8")) : null,
    };
  };
  return { before: panel("before"), after: panel("after") };
}

/** Every real piece is there: both screenshots, both snippets and the transcripts link. */
export function demoComplete(demo: Demo, data: BeforeAfterData): boolean {
  return PANELS.every((p) => demo[p].image && demo[p].snippets) && data.transcriptsUrl !== null;
}

/** "Real outputs" may be claimed once both screenshots and the transcripts link exist (B4). */
export function canClaimReal(demo: Demo, data: BeforeAfterData): boolean {
  return demo.before.image !== null && demo.after.image !== null && data.transcriptsUrl !== null;
}

/**
 * Build-time checks on the data file. Throws DemoError (fails the build) on a bad annotation or link,
 * and, with DEMO_REQUIRED=1 (production), while any placeholder remains (B5). Otherwise a missing
 * file only logs a warning, so previews keep building.
 */
export function checkBeforeAfter(
  demo: Demo,
  data: BeforeAfterData,
  kit: KitContent,
  required = process.env.DEMO_REQUIRED === "1",
): void {
  const seen = new Set<number>();
  for (const a of data.annotations) {
    if (!Number.isInteger(a.n) || a.n < 1) throw new DemoError(`annotation n=${a.n} must be a whole number from 1`);
    if (seen.has(a.n)) throw new DemoError(`two annotations are numbered ${a.n}`);
    seen.add(a.n);
    for (const [axis, v] of [["x", a.x], ["y", a.y]] as const) {
      if (!(v >= 0 && v <= 100)) throw new DemoError(`annotation ${a.n}: ${axis}=${v} must be 0–100 (a percentage of the screenshot)`);
    }
    if (!a.text.trim()) throw new DemoError(`annotation ${a.n} has no text`);
    if (!demo[a.panel].image) throw new DemoError(`annotation ${a.n} is on ${a.panel}.png, which isn't in public/demo/`);
    if (a.file && !kitPlaces(kit, a.file)) throw new DemoError(`annotation ${a.n} names ${a.file}, which the kit's selection.md doesn't place`);
  }
  const url = data.transcriptsUrl;
  if (url !== null && !/^https:\/\/\S+$/.test(url) && !/^\/(?!\/)\S*$/.test(url)) {
    throw new DemoError(`transcriptsUrl "${url}" must be https://… or a site path starting with /`);
  }
  if (!demoComplete(demo, data)) {
    const missing = [
      ...PANELS.flatMap((p) => [!demo[p].image && `${p}.png`, !demo[p].snippets && `${p}-snippets.md`]),
      url === null && "transcriptsUrl",
    ].filter(Boolean);
    if (required) throw new DemoError(`DEMO_REQUIRED=1 but placeholders remain: ${missing.join(", ")}`);
    console.warn(`before/after: showing placeholders for ${missing.join(", ")} (add the real outputs to public/demo/)`);
  }
}
