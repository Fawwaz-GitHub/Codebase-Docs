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
  transcriptsUrl: "https://gist.github.com/Fawwaz-GitHub/64a07a21a54a62326ba7d72bc5be0cdb",
  prompt: "Add a page where members book a class and pay for it.",
  // The four notes: drafted from the real outputs and approved by the maintainer, 2026-12-27 (spec 005).
  annotations: [
    // { n: 1, panel: "after", x: 62, y: 40, text: "Non-goal respected: no payment step", file: "PROJECT.md" },
    { n: 1, panel: "before", x: 44, y: 22, text: "Builds a Razorpay checkout: it can't see that payments are a non-goal", file: "PROJECT.md" },
    { n: 2, panel: "before", x: 83, y: 51, text: "Invents a sign-in shortcut (a cookie stub) to get past an open question", file: "PROJECT.md" },
    { n: 3, panel: "after", x: 50, y: 22, text: "Leaves payments out and says why: fees stay on Razorpay links", file: "PROJECT.md" },
    { n: 4, panel: "after", x: 16, y: 55, text: "Writes a draft spec for approval before any code", file: "AGENTS.md" },
  ],
};
