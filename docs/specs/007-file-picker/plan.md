# Plan: spec 007, file picker

## Approach
1. **Kit (separate repo, separate PRs):**
   - add `skills/codebase-docs/references/picker.json` (shape in `spec.md`) and a test that it agrees with `selection.md`;
   - tag a release;
   - then `chore(kit): bump to vX.Y.Z` here.
2. **Loader:**
   - `src/content/kit/parse-picker.ts` reads and zod-checks `picker.json`;
   - it checks each `template` against the parsed templates and each `guide` anchor against `file-guide.md`'s headings;
   - `KitContent` gains `picker`.
3. **Rules:**
   - `src/content/picker.ts` holds:
     - `pickFiles(picker, type, phase)` → `{ now, when, skip }`, where now items carry `existing: boolean`;
     - `checklist(result, labels)` → Markdown;
     - `parseQuery(search)` → `{ type, phase }` with defaults.
   - Pure and unit-tested. The only place the rules live.
4. **Section:**
   - `src/components/sections/Picker.tsx` is a Server Component: the h2, two fieldsets of pill radios, and all 20 answers rendered at build time, each in a `div[data-answer="saas/start"]`.
   - CSS shows the answer whose radios are checked (`#picker:has(#type-saas:checked):has(#phase-start:checked) [data-answer="saas/start"]`). The 20 rules are generated in the component from the data, like spec 005's marker rules.
5. **Client leaf:**
   - `src/components/sections/PickerSync.tsx` (`"use client"`, renders the copy button and a live region) reads the query on load, checks the radios and writes `replaceState` on change.
   - It copies the checklist of the visible answer; each answer's checklist text is rendered at build time in a `<template>`, so the client needs no data.
6. **CSS:** `globals.css`, under "file picker (spec 007)", tokens only: pills, frame, groups, the result fade, reduced motion.

## Files
- `src/content/kit/parse-picker.ts`, `schema.ts`, `load.ts`, `parse.test.ts`
- `src/content/picker.ts`, `src/content/picker.test.ts` (the three required cases + cumulative + checklist + query)
- `src/components/sections/Picker.tsx`, `src/components/sections/PickerSync.tsx`
- `src/app/page.tsx`, `src/app/globals.css`
- `DESIGN.md` (picker), `docs/ARCHITECTURE.md` (the new kit source), `PROJECT.md` status, `docs/specs/001-landing-page/spec.md` (the picker line now points here)

## Dependencies
None new: zod, the existing remark parser for the guide headings, and the clipboard API in the browser.

## Testing
- **Vitest:**
  - the three required cases on the real kit data;
  - earlier `now` files show as existing;
  - `when` keeps its trigger;
  - later phases are absent;
  - the checklist leaves out skips;
  - the query falls back on bad values;
  - drift (an unknown template, a `when` with no trigger) fails the loader.
- **Playwright:**
  - pills by mouse and keyboard;
  - JS off (CSS switching);
  - `?type=client&phase=before-real-users` opens that answer;
  - the copy output and the clipboard refused;
  - reduced motion.
- **Taste:** copy-lint, consistency, the layout check at five widths in both themes, `perf.mjs` for the HTML weight.

## Risks & rollback
- **20 answers in the HTML:** measured against 25 kB gzipped (K10). The fallback is the default answer in HTML and JS for the rest.
- **The kit PR is the long pole:** the site work can be built against a fixture copy of the proposed `picker.json` in tests, and switched to the real file at the bump.
- **Revert:** one commit here. The kit's `picker.json` is harmless if the site never reads it.
