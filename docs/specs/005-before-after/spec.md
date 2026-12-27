# Spec 005: Before / after (the same prompt, with and without docs)
**Status:** Done (built 2026-12-08; the real outputs and notes in 2026-12-27). Recommendations B1–B9 accepted by the maintainer
**Goal:** PROJECT.md goal #1 (why it matters) · #3 (every fact matches: here, real outputs only)

Numbered 005 because 004 is the problem section (the request said 004-before-after).

## Why
The problem section says agents guess without docs. This section shows it: one prompt, one model, run once in a repo without the kit's files and once with them. The visitor sees the real difference, each one pointed at the file that caused it.

## User stories
- As a **skeptical developer**, I want to see real outputs side by side, so I can judge the claim myself.
- As a **visitor who wants proof**, I want the full transcripts one click away.
- As a **phone user**, I want to switch between "Without docs" and "With docs" instead of squinting at two columns.
- As a **screen-reader or no-JS user**, I want both outputs and every annotation as text.

## Content and sources
**Real outputs** (added by the maintainer, never written by an agent): `public/demo/`

| File | Used for |
|---|---|
| `before.png` | The screenshot in the "Without docs" panel |
| `after.png` | The screenshot in the "With docs" panel |
| `before-snippets.md` | The real output as text under the "Without docs" screenshot: the text alternative, readable and searchable |
| `after-snippets.md` | The same for "With docs" |

**Annotations and the transcripts link** (typed data, edited by the maintainer): `src/content/before-after.ts`

```ts
export const BEFORE_AFTER: BeforeAfterData = {
  transcriptsUrl: null,        // e.g. a gist or a docs/ page; the caption links to it
  prompt: null,                // optional: the exact prompt, shown in the caption (B6)
  annotations: [
    // { n: 1, panel: "after", x: 62, y: 40, text: "Non-goal respected: no payment step", file: "PROJECT.md" },
  ],
};
```
- `n` is the number on the marker. `panel` is `"before"` or `"after"`. `x` and `y` place the marker as a percentage of that screenshot. `text` is the difference, and `file` is the kit file behind it.
- The renderer writes "1 · Non-goal respected: no payment step" followed by `PROJECT.md` as the file-name badge (DESIGN.md), not in brackets.
- **The array ships empty.** Annotations describe real outputs, so only the maintainer writes them. Your example above stays as a comment to copy.

| Item | Text |
|---|---|
| Section | `<section id="before-after">` right after `#why` (B2). Not in the header nav. |
| h2 | *Proposed (B3):* "The same prompt, with and without docs." |
| Tab and panel labels | Without docs · With docs |
| Caption | Real outputs · same prompt · same model · [Read the transcripts] |

## Placeholders until the real files exist (no invented outputs)
- A missing PNG → the panel's frame shows a plain, clearly labelled box: "**Placeholder** · `before.png` not added yet". There is no fake UI, no mock text and no blur.
- A missing snippets file → "**Placeholder** · `before-snippets.md` not added yet".
- No `transcriptsUrl` → the caption reads "**Placeholder** · real outputs, the same prompt and model, coming soon". The claim "Real outputs" is only printed once both PNGs and the link exist (B4).
- No annotations → markers aren't drawn and the list reads "**Placeholder** · annotations come with the real outputs".
- The taste gate fails any placeholder (its `placeholder` check), so this section can't pass the gate by accident. The build itself passes with a warning, so previews keep working (B5).

## Acceptance criteria
**Layout** (taste system)
- [x] `section.section#before-after`, plain ground (DESIGN.md: "the rest plain"), `aria-labelledby` its h2, one `.wrap`. It is one screen, or two if the screenshots are tall (`--h: 2`).
- [x] **From 1024px:** two panels side by side (`span-6` each), each a taste `.frame` holding the screenshot at its true ratio, with the panel label above. Under each frame is its numbered annotation list, then its snippets.
- [x] **Under 1024px, with JS:** the taste tabs "Without docs" / "With docs" (the `Tabs` component; keyboard arrows, no timer). One panel shows at a time, with the taste 280ms fade on switching.
- [x] **Without JS, at any width:** no tabs; both panels show stacked, "Without docs" first. The tabs only show when the theme script has run (`html[data-theme]`), and the panels are never `hidden` in the HTML. On first paint CSS hides the unselected panel (`:has([aria-selected])`), so there's no flash and no layout shift.
- [x] The caption sits under the panels in `--muted` small text: "Real outputs · same prompt · same model · Read the transcripts" (a real link, opening in the same tab, B7).

**Screenshots and markers**
- [x] `<img>` with `width`/`height` read from the PNG header at build time (no layout shift), `loading="lazy"`, and alt text naming the panel ("The agent's output without docs; the full text is below").
- [x] Markers are numbered discs (24px, accent fill, mono numerals), placed at `x%`/`y%`, `aria-hidden`. The numbered list below is the accessible version.
- [x] Hovering or focusing a list item highlights its marker: the disc scales to 1.15 and gains a 2px ring over 160ms with the taste `--ease`. Hovering a marker's list item on one panel doesn't touch the other panel. All of it rests under reduced motion (the ring only, no scale).
- [x] Nothing moves by itself or with the scroll.

**Data and drift**
- [x] Annotations are typed (`BeforeAfterData`) in `src/content/before-after.ts`; the component never holds annotation text.
- [x] Build-time checks: each annotation's `file` is a path the kit places (the same `assertKitPaths` as spec 004, path only); `n` is unique; `x`/`y` are between 0 and 100. An annotation for a missing PNG fails the build ("annotation 3 is on before.png, which isn't there").
- [x] Snippets markdown is rendered from mdast (headings, paragraphs, lists, inline code, code blocks) with the existing remark parser: no new dependency, and no raw HTML passes through.

**Checks**
- [x] `copy-lint`, `consistency` and the layout check at 1440, 1024, 768 and 390 in both themes. Expected while placeholders show: `placeholder` FAILs (by design, B5).
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass; tests cover the loader (missing files → placeholders), the data checks and the snippet renderer.

## Edge cases
- Only one PNG added → that panel shows its image, the other its placeholder; the caption stays a placeholder.
- Very tall screenshots → the frame shows the whole image, so the section may need two screens. Recommended size: about 1600×1000 (16:10), so both fit one screen at 1440.
- A snippets file with raw HTML → shown as text, never injected.
- A `transcriptsUrl` that isn't `https:` or a site path → the build fails.

## Out of scope
- Hosting the transcripts (the link points wherever you put them).
- Producing the real outputs: that's yours to run and add.
- The two dealt moments.

## Open questions: decisions to make (recommendation first)
- **B1. Spec number** → `005-before-after`. *Recommend: yes.*
- **B2. Place and id:** after `#why`, as `#before-after`, not in the nav (the nav's five links are fixed by spec 002). *Recommend: yes.* It adds a section to the one page, not a new page.
- **B3. Heading:** the section needs an h2 with a noun (taste copy rule), and the request gave none. *Recommend: "The same prompt, with and without docs."* (Alternative: "Same prompt. Same model. Different repo.")
- **B4. The "Real outputs" claim** prints only once both PNGs and the transcripts link exist; until then the caption says it's a placeholder. *Recommend: yes:* the caption must never claim what isn't there.
- **B5. Placeholders and deploys:** the build passes with a warning, so previews work, and the taste gate FAILs on placeholders. Also, with `DEMO_REQUIRED=1` (set only on the production Vercel environment), the build fails while any placeholder remains. *Recommend: yes:* production can't ship placeholders.
- **B6. Show the prompt?** "Same prompt" invites "which prompt?". *Recommend: if you fill `prompt` in the data file, the caption shows it in mono*; empty → not shown.
- **B7. Transcripts link** opens in the same tab, labelled "Read the transcripts". *Recommend: yes* (no new-tab surprises; it's a plain link).
- **B8. Snippets role:** I've read `*-snippets.md` as the text of each output, shown under its screenshot. *Recommend: yes*, as a short scrollable block (max ~12 lines, then it scrolls). Tell me if you meant something else, e.g. only the parts the annotations point at.
- **B9. Marker numbering** runs across both panels (1, 2, 3 … never two 1s), so each number names one difference. *Recommend: yes.*

---

## Plan
- **Approach:**
  - `src/content/demo.ts` reads `public/demo/` at build time: which files exist, the PNG sizes from the IHDR header, and the snippets parsed with remark.
  - `src/content/before-after.ts` holds the typed annotations and link; `page.tsx` passes both to a Server Component `BeforeAfter.tsx`.
  - The tabs are the existing `Tabs` with a new `stackWithoutJs` option, and system.js drives them.
  - CSS goes in `globals.css` under "before / after (spec 005)".
- **Files/modules:**
  - `src/content/demo.ts` (+ test)
  - `src/content/before-after.ts` (+ checks and test)
  - `src/components/sections/BeforeAfter.tsx`
  - `src/components/ui/Snippets.tsx` (the mdast → React renderer)
  - `src/components/ui/Tabs.tsx` (option)
  - `src/app/page.tsx`, `src/app/globals.css`
  - `public/demo/README.md`: what to add and the sizes; no placeholder images
  - `docs/ARCHITECTURE.md`: a second content source, maintainer media, not kit content, so no change to ADR-0001
- **Tests:** loader states (none, some, all files present); data checks (bad path, duplicate n, out-of-range x, an annotation on a missing image, a bad URL); the renderer escapes HTML; the `DEMO_REQUIRED` guard.
- **Risks & rollback:** large PNGs → keep them under ~400 kB each (checked in `perf.mjs`); revert is one commit.

## Tasks
- [x] 1. `public/demo/README.md` + the demo loader + tests.
- [x] 2. Typed data file + build checks + the `DEMO_REQUIRED` guard + tests.
- [x] 3. `BeforeAfter.tsx`, the Snippets renderer, Tabs `stackWithoutJs`, CSS: desktop, phone, no-JS.
- [x] 4. Markers and hover/focus highlight (emilkowalski-motion), reduced motion.
- [x] 5. Checks at four widths, both themes, JS off; screenshots of the placeholder state; DESIGN.md, ARCHITECTURE.md, PROJECT.md status.

## Build notes (2026-12-08)
- **Tabs and hydration:** motion.js adds its indicator inside the tab row before React hydrates, which raised React error #418 and wiped `html[data-theme]`. `Tabs` now renders the tab row as escaped server HTML, so React never compares it. Panels sit in `.tabs__panels`; with `stackWithoutJs` they are never `hidden`, and CSS hides the unselected one only when JS has run.
- **Markers:** the taste `.frame` has padding and makes its children `position: relative`, which put markers off the image. The image and markers now sit in `.ba__shot`, and the frame has no padding. Checked with temporary fixture files (since removed): markers land on their `x%`/`y%`, and the highlight works.
- **Placeholder frame** is 2:1, so the placeholder state fits one screen (taste `section-height`). A real PNG uses its own ratio.
- **Section height:** two screens (`--h: 2`) from 1024 and without JS, and only once a real screenshot is in (`.before-after--media`); one screen per tab on a phone.
- **#why changes found by the checks:** its content is now centred in the band at every width (taste `section-gaps`: 92px above and 558px below on a phone before). It takes two phone screens (`--hm: 2`, plus a phone rule in `globals.css` so the band's own minimum doesn't override it).
- **Annotations:** the file is checked with `kitPlaces` (shared with spec 004's `assertKitPaths`). n, x/y, text, images and the URL are checked in `checkBeforeAfter`. `DEMO_REQUIRED=1 pnpm build` fails with the list of what's missing (checked).
- **Checks:** the layout check gives no findings at 1440, 1024, 820, 768 and 390. `copy-lint`: 0 FAIL, 0 WARN. `consistency --quick` FAILs, all expected for now:
  - `placeholder` (B5, by design; the taste guard outlines each "Placeholder" in red);
  - `no-visual` on this section (it clears with the screenshots);
  - `cta` (the last section has no button until the rest of spec 001);
  - the known links to sections not built yet.
  - The `section-gaps` WARNs at the band edges are the ones spec 004 accepted.
- **Tests:** 59 pass (loader states, PNG header, every data check, the guard, the Snippets escaping, the Tabs row).

## Making the outputs (maintainer, 2026-12-15)
The maintainer runs them, as this spec requires. `scripts/demo-setup.sh` sets up two copies of the kit's fictional `fitzone-booking` example (README only; README plus the kit's docs), and `public/demo/README.md` has the steps. The prompt, chosen by the maintainer: "Add a page where members book a class and pay for it." (the example's `PROJECT.md` lists payments as a non-goal). Both runs use the same model, in plan mode, with the maintainer's own settings and skills off.

**Outputs in (2026-12-27):** the maintainer ran both plans (Claude Code v2.1.332, `claude-opus-5-5`, plan mode, the recommended option on every question) and added `before.png`, `after.png`, both snippet files and the transcripts gist. The four notes were drafted from those outputs and approved by the maintainer. `DEMO_REQUIRED=1 pnpm build` passes.

**Checker notes (2026-12-27, with the real outputs):** the taste checker now reports six findings in this section, all checked and false. `placeholder` ×2: the agent's own plan says "TODOs", which is the real output. `cut-text` ×2: the text versions scroll inside their box by design, as the template gallery's do. `overlap-text` and `text-contrast` on the caption: the checker reads the lines scrolled out of the text box as lying under the caption; in the browser the boxes end 32px above it and nothing covers it. They stay open because the gate allows five waivers and all five are in use.
