# Plan: spec 008, template gallery

## Approach
1. **Kit (separate repo; fold into the pending `selection-explicit-types` branch if the maintainer agrees, G2/G3):**
   - add "Filled examples by template" to the kit README's Examples section (G3);
   - CHANGELOG "Unreleased".
2. **Loader (`src/content/kit/`):**
   - `parse-examples.ts` reads that table and checks each path exists in `kit/examples/`;
   - `load.ts` reads each example file raw and adds `examples` to `KitContent` (template slug → `{ example, path, body, githubUrl }`).
   - `build-content.ts` writes byte copies of every template and shown example to `public/kit-files/` (git-ignored, G4) and clears the folder first, so a removed template leaves nothing behind.
3. **Gallery data (`src/content/gallery.ts`):**
   - `galleryData(content)` returns every template in `selection.md` order, with its row's phase, Why and path, the filled example if any, and the download and GitHub hrefs;
   - it throws `KitContentError` for a template without a row;
   - `templateHref(fileName)` → `#templates/<fileName>`, used by the header menu, the #why cards and the picker (G8).
4. **Highlighter (`src/content/markdown-highlight.ts`):** a line tokenizer for headings, list markers, block quotes, fences, tables, inline code, emphasis, links, comments, placeholders and `TODO:`. It returns tokens; rendering stays React, so text is always escaped.
5. **Section (`src/components/sections/Templates.tsx`, Server Component):**
   - `.frame` with the list `<nav>` and one viewer `<article id="templates/<file>">` per template;
   - each viewer has taste `Tabs` (Rendered through `Snippets` with `.prose`, Markdown through the highlighter), the example switch, and the buttons;
   - CSS `:target` and `:has()` choose the viewer, the phone list/viewer swap and the example swap, so it works with no JS.
6. **Client leaf (`TemplatesNav.tsx`):**
   - list clicks: `pushState`, focus the viewer heading, and on a phone scroll to the section top;
   - `aria-current` on the list;
   - Copy (reusing `CopyButton`) for the shown file.
7. **CSS:** `globals.css`, under "template gallery (spec 008)", tokens only. The viewer fades in over 160ms; reduced motion swaps at once.

## Files
- `src/content/kit/parse-examples.ts`, `schema.ts`, `load.ts`, `parse.test.ts`; `scripts/build-content.ts`; `.gitignore` (`public/kit-files/`)
- `src/content/gallery.ts` (+ test), `src/content/markdown-highlight.ts` (+ test), `src/content/templates-nav.ts`, `src/content/picker.ts`
- `src/components/sections/Templates.tsx`, `TemplatesNav.tsx`, `Problem.tsx` (hrefs); `src/app/page.tsx`; `src/app/globals.css`
- `DESIGN.md` (gallery), `docs/ARCHITECTURE.md` (kit-files, examples), spec 001's gallery line, `PROJECT.md` status

## Dependencies
None new (G5: own highlighter; remark is already in).

## Testing
- **Vitest:**
  - byte for byte for every template and example: the Copy string, the Markdown view's text and `public/kit-files/` all equal the kit file as Buffers;
  - a template added to a kit copy appears; one with no row fails;
  - the highlighter's tokens, escaping and round trip;
  - `#templates/` hrefs everywhere.
- **Playwright:**
  - list → viewer at 1440 and 390, Back on a phone;
  - a deep link;
  - JS off (`:target`, tabs, the example switch, download);
  - copy and the clipboard refused;
  - keyboard through the list, tabs and buttons.
- **Taste:** copy-lint, consistency, layout at five widths in both themes, perf (G9), gate.

## Risks & rollback
- **HTML weight (G9):** measured. The fallback is to render the default template only and fetch the rest.
- **`:target` and the sticky header:** `scroll-margin-top: var(--nav)` on the viewers, plus the JS focus handling.
- **The kit release is the long pole:** this ships in the same bump PR as the picker.
- **Revert:** one commit. The old anchors come back with it.
