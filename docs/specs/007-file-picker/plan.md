# Plan: spec 007, file picker

## Approach
1. **Kit (separate repo, separate PRs):**
   - make `skills/codebase-docs/references/selection.md` explicit (option 1; drafted on the kit branch `selection-explicit-types`), with the guide's phase name and the CHANGELOG in step;
   - tag a release;
   - then `chore(kit): bump to vX.Y.Z` here.
2. **Loader:**
   - `parse-selection.ts` reads per-type cells in every phase table, plus the optional Why, When and Notes columns before them;
   - `parse-guide.ts` reads `file-guide.md`'s headings, for links to files with no template;
   - `scripts/build-content.ts` honours `KIT_DIR` to preview an unreleased kit checkout.
3. **Rules:** `src/content/picker.ts` holds:
   - `pickFiles(selection, type, phase)` → `{ now (existing flag), when (trigger), skip (reason) }`;
   - `checklist()`, `parseQuery()` and `linkFor()`;
   - `pickerData(content)`: all 20 answers with links and checklist text.
   
   It is pure, unit-tested, and the only place the rules live.
4. **Section:**
   - `src/components/sections/Picker.tsx` (Server Component) renders the h2, two fieldsets of pill radios and all 20 answers.
   - One generated rule per choice hides the answers of the unchecked radios (`.picker:has(#pk-type-saas:not(:checked)) [data-type="saas"]`), so it works without JS.
5. **Client leaf:** `src/components/sections/PickerSync.tsx` reads and writes `?type=&phase=` (`replaceState`). It also holds the copy button (only once hydrated), the live region and the read-only text area fallback.
6. **CSS:** `globals.css`, under "file picker (spec 007)", tokens only:
   - pills on the taste `.tab`, with the checked one in the action fill;
   - the groups;
   - a long answer scrolls inside its group from 640px, so the section keeps its screens;
   - the 160ms result fade, off under reduced motion.

## Testing
- **Vitest (`picker.test.ts`):** a synthetic selection.md in the explicit format covers:
  - parsing;
  - the cumulative rule and earlier files shown as existing;
  - triggers and reasons;
  - later phases absent;
  - dedupe;
  - Should;
  - failing on the old format;
  - the checklist, the query and links.
- **With the bump:** the three required cases on the real kit data. They pass today on the kit branch through `KIT_DIR`.
- **Playwright, checked on the KIT_DIR preview:**
  - JS off switches by CSS;
  - `?type=client&phase=before-real-users` opens that answer;
  - a change writes the query;
  - copy yields the Markdown;
  - arrow keys move within a group.
- **Taste:** copy-lint, consistency and layout on the preview. Open items are listed in `tasks.md`.

## Risks & rollback
- **20 answers in the HTML:** +24.3 kB gzipped (13.1 → 37.4 kB), just under the 25 kB budget (K10).
- **Revert:** the section isn't mounted until the bump; one commit reverts it.
