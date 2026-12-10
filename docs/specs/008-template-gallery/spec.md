# Spec 008: Template gallery (#templates)
**Status:** Built (2026-12-09); on the page since the kit v0.2.0 bump (2026-12-10), after #picker. G1–G10 approved as recommended, with one change to G9 (below).
**Goal:** PROJECT.md goal #2 (copy in one click) · #3 (every fact matches the kit)

Numbered 008 because 007 is the file picker (the request said `007-template-gallery`). The plan is in `plan.md` and the tasks in `tasks.md`.

## Why
The kit's templates are what a visitor takes away. Today the header's Templates menu, the six #why cards and the picker all link to template anchors that don't exist yet (open `links` FAILs in the gate). The gallery makes those links land. Each template can be read, copied byte for byte, downloaded or opened on GitHub, without leaving the page.

## Data: what comes from the kit
The request says `/kit/skill/codebase-docs/templates/`. The folder is `kit/skills/codebase-docs/templates/` (10 files today, 8 kB). The loader already reads it (`content.templates`: slug, file name, title, raw body, line count, GitHub URL at the pinned commit).

| Field | Source | Notes |
|---|---|---|
| Name | the file name (`AGENTS.md`, `adr.md`) | as requested |
| Where it goes | `selection.md`: the path of the row that places it (`docs/decisions/NNNN-title.md` for `adr.md`, `docs/specs/NNN-name/` for `spec.md`, `docs/ARCHITECTURE.md`) | the same match the header menu uses today |
| Phase | `selection.md`: the phase of that row (Start, First version…) | |
| Purpose | `selection.md`: that row's **Why** | the one-line Why exists only in the explicit format (spec 007, option 1), so the gallery needs the same kit release as the picker (G2) |
| Filled example | a file in `kit/examples/` (G3) | optional per template |

**The metadata map is already in the kit (G1).** `selection.md` (option 1, on the kit branch) gives every file its phase and a one-line Why. A second map would repeat it, and two maps can drift. So: no new file. A template is matched to its `selection.md` row by the rule `templates-nav.ts` already uses (same file name; `spec.md` → `docs/specs/`; `adr.md` → `docs/decisions/`).

**A new template appears with no site change.** The gallery lists every `.md` in `templates/`, in phase order then the row's order in `selection.md`. If a new template has no row in `selection.md`, the build fails and names the file. The kit's own rule is that templates and references agree, so that's a kit fix (one row), never a site change. A new phase or column still needs a human (AGENTS.md).

## User stories
- As a **developer**, I pick `AGENTS.md`, read it rendered, switch to the Markdown, press Copy and paste it into my repo unchanged.
- As a **freelancer**, I open `HANDOVER.md` and see the filled example from the kit's fictional `sunrise-dental` project, to see what "done" looks like.
- As **anyone**, I share `…/#templates/DESIGN.md` and it opens on that template.
- As a **phone user**, I pick from the list, read the template full width, and go back to the list.
- As a **keyboard, screen-reader or no-JS user**, I can choose a template, read both views and download it.

## Content
| Item | Text | Source |
|---|---|---|
| Section | `<section id="templates">`: the header's "Templates" link (spec 002) | fixed |
| h2 | Copy a template | maintainer. `nav-labels` may WARN ("Templates" isn't its first word; G10) |
| Lede | one line, e.g. "Every template in the kit, exactly as it ships. Copy one, or download it." | site (copy-lint) |
| List item | the file name (file-name badge), the phase, the one-line Why | kit |
| Viewer head | the file name, where it goes ("Goes in `docs/decisions/`"), the line count | kit |
| Tabs | Rendered · Markdown | maintainer |
| Buttons | Copy · Download .md · View on GitHub | maintainer (labels G7) |
| Toggle | Show filled example: from `sunrise-dental` (the example's folder name) | maintainer + kit |
| Back (phone) | ← All templates | site |

## Acceptance criteria
**Data**
- [ ] Every `.md` in `kit/skills/codebase-docs/templates/` is listed, with nothing hard-coded. A template-name list in the site would fail review.
- [ ] Phase, Why and the path come from `selection.md`. A template with no row fails `pnpm content` with its file name.
- [ ] The copied, downloaded and Markdown-view text of a template is **byte for byte** the kit file (unit test below).

**Layout** (taste: one `.wrap`, `--h: 2` at 1440, equal edges)
- [ ] **From 1024: list left (span 4), viewer right (span 8), in one `.frame`.**
  - The list is a `<nav aria-label="Templates">` of links. The current one shows the taste "current" line (`aria-current="true"`).
  - The viewer's body scrolls inside the frame, so the section keeps two screens.
- [ ] **Below 1024: the list, full width.**
  - Picking a template shows the viewer full width in place of the list, with "← All templates" first (a link to `#templates`, which returns to the list).
  - The phone section grows with the viewer (taste: a phone section grows with what it holds).
- [ ] With no deep link, desktop shows the first template (`PROJECT.md`, phase 0, first row); a phone shows the list.

**Viewer**
- [ ] The taste tabs "Rendered" / "Markdown" (keyboard, never timed).
  - **Rendered:** the template through the existing safe renderer (`Snippets`: mdast → React, no raw HTML; HTML comments and `<Placeholders>` show as text), with prose styles from the taste tokens (G6).
  - **Markdown:** the raw file in a `<pre>` with build-time highlighting (headings, list markers, emphasis, inline code, fences, links, tables, `<!-- comments -->`, `<Placeholders>` and `TODO:`), in the taste mono, no dependency (G5).
- [ ] **Copy:** the shown file's exact text goes to the clipboard. The button's label becomes "Copied" for 2s, with a polite live region. If the clipboard is refused it says "Select the text to copy" and selects the Markdown `<pre>`.
- [ ] **Download .md:** an `<a download>` to a static copy of the file written at build time (`out/kit-files/…`). It works without JS (G4).
- [ ] **View on GitHub:** the file at the pinned commit (`githubUrl`), opened in the same tab.
- [ ] **Show filled example** (only when the template has one):
  - a native checkbox (a switch) swaps both tabs, the line count and all three buttons to the example file;
  - the viewer head names the example ("Example: `sunrise-dental/docs/HANDOVER.md`");
  - unchecked by default, and it works without JS (CSS `:has(:checked)`).

**Deep links**
- [ ] **`#templates/<filename>`** (e.g. `#templates/AGENTS.md`, `#templates/adr.md`) opens that template. Each viewer panel has that id, and CSS `:target` shows it, so it works without JS.
- [ ] **One anchor scheme across the page (G8).** The header's Templates menu, the #why cards and the picker's links move from `#template-<slug>` to `#templates/<filename>`.
- [ ] With JS, picking from the list:
  - sets the hash with `history.pushState`, so Back returns to the previous template or the list;
  - moves focus to the viewer's heading;
  - scrolls only on a phone, to the section top.
  
  An unknown `#templates/x.md` shows the default, with no error.

**Motion** (emilkowalski-motion, inside taste)
- [ ] The taste tab fade. A newly shown viewer fades in over 160ms, rising 4px (opacity and transform only). List links: the taste hover. Buttons: the taste step and press. Nothing moves by itself or with the scroll; reduced motion swaps at once.

**Tests**
- [ ] **Byte for byte:** for every template file, the string handed to Copy, the Markdown view's text (with the highlight spans removed) and the downloaded file all equal `readFileSync(kit file)` as bytes (Buffers compared, so a BOM, CRLF or trailing newline can't slip).
- [ ] The same for each example file the gallery shows.
- [ ] A template added to a copy of the kit appears in the gallery data with no code change. One with no `selection.md` row fails with its name.
- [ ] Highlighter: each token kind, HTML-escaping (`<script>` stays text), and the text round-trips.

**Checks**
- [ ] copy-lint, consistency and the layout check at 1440, 1024, 820, 768 and 390, dark and light, JS on and off; tap-size; perf (the HTML weight of every template in two views plus the examples; G9).
- [ ] The `links` FAILs for `#template-*` clear.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- **Two example files fit** (`AGENTS.md` is in both `fitzone-booking` and `sunrise-dental`): G3 decides which.
- **An example file identical to its template** (`fitzone-booking/docs/specs/_template.md` is `spec.md` unchanged) is not a filled example, so it isn't offered.
- **`taskboard-audit`'s docs are wrong on purpose** (kit AGENTS.md), so they are never offered as filled examples (G3).
- **A template with a fenced block, a table or an HTML comment** renders as text in Rendered and verbatim in Markdown. Nothing from a template is ever injected as HTML.
- **A file name with characters an id can't hold:** the kit uses plain names; any other name fails the build, never a silently broken link.
- **A very long template** scrolls inside the viewer on desktop; it is never cut.

## Out of scope
- Editing or filling a template in the browser.
- Rendering the full guide (PROJECT.md non-goal: link to it).
- Search or filtering the list (10 items).

## Open questions: decisions to make (recommendation first)
- **G1. The metadata map is `selection.md`**, not a new file. *Recommend: yes.* Option 1 already gives every file a phase and a Why there, so a second map would repeat it. (Alternative: a `templates` table in a kit reference, with purpose and phase per template, kept in step with `selection.md` by hand.)
- **G2. Ship the gallery with the kit bump**, in the same PR as the picker, because the Why is in the new format only. *Recommend: yes:* build it now against the kit branch (`KIT_DIR`) and mount it at the bump. (Alternative: mount now with no purpose line, then add it at the bump.)
- **G3. Which example file to show.** *Recommend: a small Markdown table in the kit*, "Filled examples by template" (`| Template | Example file |`), added to the kit README's Examples section on the same kit branch:
  - one row per template that has a good example (`HANDOVER.md` → `examples/sunrise-dental/docs/HANDOVER.md`);
  - the site reads it and fails on a path that doesn't exist;
  - it's your choice per template, it keeps `taskboard-audit`'s deliberately wrong files out, and it's plain Markdown, as the kit's rules require.
  
  (Alternative with no kit change: the site picks the same path in `sunrise-dental`, then `fitzone-booking`, skips any file identical to its template, and never uses `taskboard-audit`. That puts the kit's intent in site code.)
- **G4. Download from a static copy** written by `pnpm content` into `public/kit-files/` (git-ignored build output; the files are byte-identical, and the test checks them). *Recommend: yes:* it works without JS. (Alternative: a Blob URL made by JS on click.)
- **G5. Markdown highlighting with a small build-time tokenizer**, about 80 lines, tested, emitting `<span class="md-…">`. *Recommend: yes:* no dependency and no client JS. (Alternative: Shiki at build time: exact TextMate grammar, a dev dependency of several MB, more build time.)
- **G6. Rendered view styles:** extend the existing `.snippets` styles (spec 005) into a `.prose` block with taste tokens: h1–h3 at taste text sizes, list spacing, table rules, and code in mono with `--line`. *Recommend: yes:* one reading style for kit text across the page.
- **G7. Button labels and the dealt style.**
  - Copy is the primary (action fill), because it's the section's main act.
  - Download .md and View on GitHub are the `arrow` secondaries.
  - *Recommend: "Copy", "Download .md", "View on GitHub"* as asked. copy-lint wants a verb and an object, so "Copy" may WARN; "Copy the file" passes, and is your call.
- **G8. Deep links `#templates/<filename>` everywhere**, replacing `#template-<slug>` in the header menu, the #why cards and the picker (spec 007's K7 chose `#template-<slug>`; your new scheme wins). *Recommend: yes:* one scheme, and it's readable.
- **G9. Everything rendered in the HTML** (10 templates in two views, plus the shown examples, about 20–30 kB gzipped by estimate), so it works without JS. *Recommend: yes*, measured with `perf.mjs`. (Alternative: render only the default template, and JS fetches the rest from `/kit-files/`.)
  - **Measured (2026-12-09):** everything inline came to 110 kB gzipped, because the RSC payload repeats the HTML and the examples were 78% of the text. So the templates stay inline (both views, no JS needed) and each filled example is prebuilt at build time to `/kit-files/views/<template>.json` (`text`, `rendered`, `markdown`), fetched when its switch is turned on. The page is 62.9 kB gzipped with the picker and the gallery (picker alone: 37.4 kB). Without JS the switch is a link to the example on GitHub.
- **G10. Heading "Copy a template"** keeps your wording; `nav-labels` may WARN, as for #why and #picker. *Recommend: keep it.*

## Build notes (2026-12-10, on the page with kit v0.2.0)
- **Mounted** after #picker with the kit bump.
- **Templates load when opened (maintainer, option 3 for mobile Performance).** Only the first template's two views are in the page, since a desktop shows it first. The other nine viewers keep their header, actions and tabs; `TemplatesNav` fills their panes from `/kit-files/views/templates/<file>.json` (written at build by `writeKitFiles`, the same shape as the examples' views) the first time each is shown. Copy reads the same file. Without JS, or if the fetch fails, the panes say "Read <file> on GitHub". The gallery went from 69 kB to 46 kB of HTML. Tests check both the markup and the written views.
- **Motion:** the viewer's fade runs only after a visitor acts in the section (`data-picked`), not when it first renders.
