# Spec 003: Hero
**Status:** Done (built 2026-12-08). Recommendations H1–H9 accepted by the maintainer
**Goal:** PROJECT.md goal #1 (what the kit is and why it matters within one screen) · #2 (install one click away) · #3 (facts match the kit)

Numbered 003 because 002 is the header (the request said 002-hero).

## Why
The hero is the one screen most visitors see. It has to name the problem (agents start with no context), say what the kit is, and put "Install the skill" in reach, before anything scrolls.

## User stories
- As a **developer building with AI agents**, I want to see in one screen what the kit gives me and reach the install command in one click.
- As a **freelancer or solo builder**, I want to see the actual files it writes, so I can judge how light it is.
- As a **visitor on a small phone (375×667)**, I want the headline and both buttons without scrolling.
- As a **visitor with reduced motion**, I want the finished picture straight away, with nothing hidden.

## Content (the maintainer's copy; copy-lint: 0 FAIL, 0 WARN)
| Item | Text | Source |
|---|---|---|
| h1 | Your AI agent starts every session knowing nothing. | maintainer |
| Lead | A guide, a Claude skill and templates for the Markdown files that give AI coding agents your project's context — what it's for, how it's built, and what not to touch. | maintainer |
| Primary | **Install the skill** → `#install` (taste `btn--primary`, drawn arrow) | maintainer |
| Secondary | **View on GitHub** → kit repo (`kitContent.kit.repoUrl`, not typed by hand) | loader |
| Proof line | Open source · MIT · Works with any tool that reads `AGENTS.md` | maintainer; checked: `kit/LICENSE` is MIT, `kit/README.md` says `AGENTS.md` is the cross-tool source of truth (H8) |

**The file tree** (in the dealt app window; file names in mono):

| File | Comment (site copy, checked against `kit/…/references/file-guide.md`) |
|---|---|
| `PROJECT.md` | `# why it exists, and what's out of scope` |
| `README.md` | `# from git clone to running` |
| `AGENTS.md` | `# the rules every agent reads` |
| `CLAUDE.md` | `# points Claude to AGENTS.md` |
| `DESIGN.md` | `# your brand, so the UI isn't generic` |
| `docs/ARCHITECTURE.md` | `# where a change belongs` |

The file names are kit facts: the loader checks that each one is a template in the kit and fails the build if one is renamed or removed. The comments are our own one-liners, so they live in the component (not kit text).

## Acceptance criteria
**Layout** (taste `hero--collage`, DESIGN.md deal)
- [x] `section.hero.hero--collage[data-enter]` on `bg-mist`, first in `<main id="top">`, `aria-labelledby` its h1. The only `<h1>` on the page.
- [x] From 1024px: text left (`span-5`), art right (`span-6 start-7`) on the lit `sky` ground with the `silk-folds` effect in `[data-visual]`. The window sits 64px in and is cut by the frame's right and bottom edges; the small card sits over its lower-left corner (300px).
- [x] Under 1024px: stacked, text first, art under it. At 390: hero is one screen, art 342 wide and at least 220 tall, window alone (no small card), as taste sets it.
- [x] **375×667:** h1, lead, both buttons and the proof line are above the fold (draft measure: h1 3 lines at 40px, lead ends ~240px into the hero; with the 56px nav and the buttons, about 400px of 667). The art may start below the fold.
- [x] Buttons are the page's one button pair (dealt `arrow`), 44px tall, wrap to two rows on a phone if they must, never shrink under 44px.

**The animated tree** (H2, H3)
- [x] The window is a repo view of the kit's fictional example `fitzone-booking`: title bar `fitzone-booking · codebase-docs v0.1.0` (version from the loader), then the six rows above. `docs/` shows as a folder row with `ARCHITECTURE.md` indented under it.
- [x] After the hero's entrance, the rows arrive **one by one**, 300ms apart: each fades in and rises 6px over 220ms with the taste `--ease`; its comment follows 80ms later. A mono caret sits on the row being written and is gone at the end. The whole run ends in under 2.6s and **plays once**, then the tree stays finished and still (no loop, so no pause button is needed).
- [x] CSS only (keyframes + `animation-delay`): no JS, no images, transform and opacity only.
- [x] The full tree is in the HTML. With `prefers-reduced-motion: reduce` it shows finished from the first paint; nothing is ever hidden from assistive tech or crawlers. The art frame has `role="img"` and an `aria-label` that names the six files; the window itself is `aria-hidden`.
- [x] Under ~480px of window width the comment drops under its file name (container query), so no row is cut.

**Small card** (desktop only; H4)
- [x] Title `codebase-docs skill` with a `Done` chip, then the skill's three steps read from `kit/…/SKILL.md` by the loader: **Gather context · Decide which files · Write the files**, each with a check.
- [x] The taste collage loop (`data-ly-steps="700"`): shows finished first, holds 1.8s, then its three steps arrive 0.7s apart and it holds again; restarts when the pointer enters; pause disc bottom-right; rests under reduced motion.

**Checks**
- [x] `copy-lint.mjs`, `assets/layout/check.mjs` and `consistency.mjs` pass for the hero at 1440, 1280, 1024, 390 and 375 in dark and light; no console errors.
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass; loader tests cover the new fields and their drift errors.

## Edge cases
- The kit renames `ARCHITECTURE.md` or drops a template, or `SKILL.md` loses its "Step N —" headings → the build fails with a message naming the file.
- The light theme: `silk-folds` and `sky` were dealt for dark. Check them in light; if contrast or the effect fails, re-deal with `effects.mjs --palette light` and record it in DESIGN.md.
- No WebGL (or the 4-context cap): the effect's own still fallback shows; the window and card don't depend on it.
- JS off: everything shows finished (the tree is CSS; the card is finished by default).

## Out of scope
- The install command block itself (it's in `#install`, spec 001).
- Any other section, and the two dealt moments (`iris-opens`, `word-highlight`), which belong to later sections.
- Analytics on the buttons (not approved).

## Open questions: decisions to make (recommendation first)
- **H1. Spec number** → `003-hero` (002 is the header). *Recommend: yes.*
- **H2. The window shows the file tree.** The deal says the app window shows "Claude Code running the skill and writing `AGENTS.md` / `PROJECT.md`". Your file tree is that same idea, shown as the result: a repo view of `fitzone-booking` with the files arriving as they're written. *Recommend: the tree is the window; the skill's steps go in the small card (H4).*
- **H3. Plays once, not a loop.** Taste wants hero art to show the finished picture and anything over 5s to have a pause button. A once-only 2.6s run that ends finished meets both and stays calm (emilkowalski-motion: no endless decorative loops). *Recommend: once.* (Alternative: loop every ~4s with a pause disc.)
- **H4. Small card with a loop.** The collage's built-in moment is a 3-step loop in the small card. The kit's skill has exactly three steps, read from `SKILL.md`. This needs a **new loader field** (`skillSteps`), which AGENTS.md says to ask about. *Recommend: yes, add it.* (Alternative: no small card, or a static card.)
- **H5. Hard fact on the first screen** (taste copy rule). *Recommend: `codebase-docs v0.1.0` in the window's title bar, from the loader*, so it shows on phones too.
- **H6. The h1 runs to 4 lines at 1024–1279px** (3 at 1440 and on phones; taste's collage allows 3, max 48 characters; yours is 51). *Recommend: keep your headline and give the text `span-6` from 1024–1279 only, if the taste layout check accepts it; otherwise record a waiver.* (Alternative: a shorter headline, e.g. "Your AI agent starts every session blind." 41 characters.)
- **H7. The tree's comments** are our own copy (table above). *Recommend: approve or edit them here.*
- **H8. Check MIT at build time:** the loader reads `kit/LICENSE` and fails if it isn't MIT, so the proof line can't drift. *Recommend: yes (tiny).*
- **H9. GitHub link** uses the loader's `kit.repoUrl`. *Recommend: yes.*

---

## Plan
- **Approach:** a Server Component `Hero.tsx` with the taste collage markup (`hero-collage.html`), the `d-win` window and `d-card` note from the taste demo, and our own tree rows. CSS in `globals.css` under a "hero (spec 003)" block, taste tokens only. The effect is mounted the way `effects.mjs` prints it for `silk-folds`.
- **Files/modules:**
  - `src/components/sections/Hero.tsx` (new)
  - `src/app/page.tsx` (render it, pass props)
  - `src/app/globals.css` (hero block)
  - `src/content/kit/schema.ts`, `load.ts`, new `parse-skill.ts` (skill steps, license), `parse.test.ts`
  - `src/content/hero.ts` (+ test): the six tree files, checked against `templates`; fails if one is missing
  - `layout.tsx` only if the effect needs its script/link
  - `DESIGN.md` (any re-deal), this spec's status
- **Data:** `KitContent.kit` gains `license: "MIT"`; `KitContent` gains `skillSteps: string[]` (exactly 3 expected now; any other count fails until we decide).
- **Tests:** loader drift cases (missing step headings, non-MIT license, a tree file missing); Playwright pass at five widths, both themes, reduced motion; the fold check at 375×667.
- **Risks & rollback:** WebGL cost on low-end phones (taste caps contexts and has a still fallback); revert is one commit.

## Tasks
- [x] 1. Loader: `skillSteps`, `license`, tree-file check, with tests → `pnpm test` green.
- [x] 2. `Hero.tsx` static markup and layout at all widths (no motion yet) → layout check passes.
- [x] 3. Tree entrance (CSS), reduced motion, container query → checked in Playwright.
- [x] 4. Small card + taste step loop; `silk-folds` effect; light-theme check (re-deal if needed).
- [x] 5. Full checks (`copy-lint`, `consistency`, layout check, Playwright at 375×667), screenshots, DESIGN.md + status.

## Build notes (2026-12-08)
- **H6 changed in building:** the h1 took 4 lines at 1280 too (the column is narrower below 1440), so the text takes six columns from 1024 to 1439, not 1024 to 1279. Measured: 3 lines at 1440, 1280, 1024, 390 and 375.
- **Small card from 1280 up only.** Below 1280 the window is narrow, its rows stack (comment under the file name) and the card would cover them, so the window shows alone there. This is the taste rule for a split frame's second piece (hidden from 1024 to 1279 and on a phone).
- **375×667:** the proof line ends at 522px; the art starts at 566px.
- **Light theme:** `silk-folds` (made for light, dark and colour) and `sky` both read well in light; no re-deal.
- **Tailwind clash fixed:** Tailwind's `start-7` (an inset) shares its name with the taste grid class `start-7` and pushed the art 28px past the container. `globals.css` now stops Tailwind from generating `start-*`.
- **Checks:** the taste layout check gives no findings at 1440, 1024, 820, 768 and 390. `copy-lint` on `out/index.html`: 0 FAIL, 0 WARN. `consistency --quick` leaves the accepted links to sections not built yet, and four WARNs: `copy-actions` (the nav says "Install", the hero says "Install the skill", both your wording), `nav-labels` (the logo opens the hero), `moment-none` (the moments come with later sections) and `share-meta` (`og:image`, still to do).
