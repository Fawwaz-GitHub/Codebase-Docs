# public/demo — real outputs for the before/after section (spec 005)

Add the maintainer's **real** outputs here. Nothing in this folder is written by an agent.

| File | What it is |
|---|---|
| `before.png` | Screenshot of the agent's output **without** the kit's docs in the repo |
| `after.png` | Screenshot of the same prompt, same model, **with** the docs |
| `before-snippets.md` | The "without" output as text (shown under its screenshot; headings, paragraphs, lists, code) |
| `after-snippets.md` | The same for "with" |

- Screenshots: PNG, about **1600×1000 (16:10)** so both panels fit one screen at 1440, under ~400 kB each.
- The transcripts link, the exact prompt and the numbered annotations live in
  `src/content/before-after.ts` (marker positions are percentages of each screenshot).
- Until a file is here, the site shows a labelled placeholder in its place, and the caption doesn't
  claim "Real outputs". A production build with `DEMO_REQUIRED=1` fails while any placeholder remains.
