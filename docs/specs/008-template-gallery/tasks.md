# Tasks: spec 008, template gallery

Each task is one commit and ends green (`pnpm typecheck && pnpm lint && pnpm test`).

## Kit repo (codebase-docs-kit)
- [x] K-1. "Filled examples by template" table in the kit README (G3), on the `selection-explicit-types` branch, with a CHANGELOG entry.
- [ ] K-2. The maintainer reviews, merges and tags (the same release as spec 007). The branch is local only: pushing needs the Claude GitHub App on codebase-docs-kit.

## This repo
- [x] 1. Loader: the examples table, example bodies, the `public/kit-files/` byte copies; drift tests.
- [x] 2. `gallery.ts` + `templateHref`; header menu, #why cards and picker links move to `#templates/<file>` (G8).
- [x] 3. `markdown-highlight.ts` + tests.
- [x] 4. `Templates.tsx`: list, viewers, tabs, example switch, buttons; CSS with `:target` and `:has()`; JS off works.
- [x] 5. `TemplatesNav.tsx`: pushState, focus, phone scroll, `aria-current`, copy.
- [x] 6. Byte-for-byte tests (Copy string, Markdown view text, downloaded file) for every template and example (an example through its prebuilt view JSON).
- [x] 7. Motion (emilkowalski-motion) and the checks: copy-lint, consistency, layout at five widths, perf, both themes; then DESIGN.md, ARCHITECTURE.md, spec 001. PROJECT.md status moves at task 8.
- [ ] 8. At the kit bump: mount `<Templates>` in `page.tsx` with the picker; add the real-data tests (Why on every row, the examples table) and update PROJECT.md status. Open from the checks: the picker (spec 007) leaves ~940px of air above the gallery at 1440 (consistency `section-air`): its short answers sit in a two-screen section.
