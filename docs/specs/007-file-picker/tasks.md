# Tasks: spec 007, file picker

Each task is one commit and ends green (`pnpm typecheck && pnpm lint && pnpm test`).

## Kit repo (codebase-docs-kit, its own PRs)
- [ ] K-1. Draft `skills/codebase-docs/references/picker.json` from `selection.md` (every row, the prose rules made explicit, a one-line `why` each, `template` and `guide` links). The maintainer reviews the wording.
- [ ] K-2. Kit test: `picker.json` and `selection.md` name the same files in the same phases.
- [ ] K-3. Maintainer merges and tags a release.

## This repo
- [ ] 1. `chore(kit): bump to vX.Y.Z` (its own PR).
- [ ] 2. Loader: `parse-picker.ts`, schema, `KitContent.picker`, drift tests → `pnpm test` green.
- [ ] 3. Rules: `pickFiles`, `checklist`, `parseQuery` + tests, including:
  - Client + Before real users includes `docs/HANDOVER.md`;
  - Library + Start does not include `DESIGN.md`;
  - SaaS + Before real users includes `docs/BILLING.md`.
- [ ] 4. `Picker.tsx`: fieldsets and pills, 20 answers, CSS switching with no JS → layout check at five widths.
- [ ] 5. `PickerSync.tsx`: URL read/write, copy as checklist, live region, clipboard fallback → Playwright.
- [ ] 6. Motion (emilkowalski-motion): pill press, result fade, reduced motion; both themes.
- [ ] 7. Checks: copy-lint, consistency, layout, `perf.mjs` (HTML weight); screenshots; DESIGN.md, ARCHITECTURE.md, PROJECT.md status, spec 001 picker line.
