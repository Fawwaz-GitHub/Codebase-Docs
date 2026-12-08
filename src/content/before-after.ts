/**
 * The before/after section's data (spec 005). Edit this file, not the component.
 * Annotations describe the REAL outputs in public/demo/: write them only from those outputs.
 * Checked at build time (src/content/demo.ts → checkBeforeAfter): each `file` must be a path the kit
 * places, `n` unique, `x`/`y` 0–100, and its screenshot must exist.
 */

export type Panel = "before" | "after";

export interface Annotation {
  /** The number on the marker; unique across both panels (1, 2, 3 …). */
  n: number;
  panel: Panel;
  /** Marker position, as a percentage of that screenshot's width and height. */
  x: number;
  y: number;
  /** The difference, e.g. "Non-goal respected: no payment step". */
  text: string;
  /** The kit file behind it, e.g. "PROJECT.md" (shown in the file-name badge). */
  file?: string;
}

export interface BeforeAfterData {
  /** Where the full transcripts are: https://… or a site path. null until you add them. */
  transcriptsUrl: string | null;
  /** The exact prompt, shown in the caption when set. */
  prompt: string | null;
  annotations: Annotation[];
}

export const BEFORE_AFTER: BeforeAfterData = {
  transcriptsUrl: null,
  prompt: null,
  annotations: [
    // { n: 1, panel: "after", x: 62, y: 40, text: "Non-goal respected: no payment step", file: "PROJECT.md" },
  ],
};
