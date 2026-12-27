# Tasks: spec 007, file picker

## Kit repo (codebase-docs-kit, its own PRs)
- [x] K-1. Make `selection.md` explicit, with the guide's phase name and the CHANGELOG: commit 919a480 on the branch `selection-explicit-types` (not pushed: the Claude GitHub App isn't on the kit repo; there's a patch file).
- [ ] K-2. The maintainer reviews the wording, merges, and tags a release.

## This repo
- [x] 1. Loader: per-type cells, Why and When in every phase table, the file guide's headings, the `KIT_DIR` preview.
- [x] 2. Rules: `pickFiles`, `checklist`, `parseQuery`, `linkFor`, `pickerData`, with synthetic tests.
- [x] 3. `Picker.tsx`: fieldsets and pills, 20 answers, CSS switching with no JS.
- [x] 4. `PickerSync.tsx`: URL read/write, copy as checklist, live region, clipboard fallback.
- [x] 5. Motion: pill press, the result fade, reduced motion.
- [ ] 6. `chore(kit): bump to vX.Y.Z` (its own PR):
  - mount `<Picker data={pickerData(kitContent)} />` after `<Layers>` in `page.tsx`;
  - add the three real-data tests:
    - Client + Before real users includes `docs/HANDOVER.md`;
    - Library + Start does not include `DESIGN.md`;
    - SaaS + Before real users includes `docs/BILLING.md`.
- [ ] 7. Checks on the mounted page, dark and light: copy-lint, consistency, layout at five widths, gate.
  Open on the KIT_DIR preview:
  - **copy-lint `copy-contrast` FAIL:** the kit's own Why lines ("instead of", "use … instead") are repeated across all 20 answers. That's kit text, which we can't edit here. The maintainer must decide between marking the answers as product UI (`data-ui`), a waiver, or rewording in the kit.
  - **consistency `no-visual` on #picker:** the frame is the tool itself. Same decision.
  - **`scroll-reveal` on the first pill:** a 0.2s colour transition the checker ties to an IntersectionObserver. It doesn't reproduce without the checker's pointer (likely hover); look again once mounted.
  - **`cta`:** #picker is the last section for now; this clears when later sections land.
  - Template links (`#template-<slug>`) are known missing-section link FAILs until the template gallery.
