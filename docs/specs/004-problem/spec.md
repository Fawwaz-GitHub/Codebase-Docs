# Spec 004: Problem section (#why)
**Status:** Done (built 2026-12-08). Recommendations P1–P8 accepted by the maintainer
**Goal:** PROJECT.md goal #1 (why it matters, within the first screens) · #3 (facts match the kit)

Numbered 004 because 003 is the hero (the request said 003-problem).

## Why
The hero says agents start with nothing. This section shows what that costs in practice, failure by failure, and names the one file that stops each. It turns "write docs" into six concrete reasons a visitor recognises from their own sessions.

## User stories
- As a **developer building with AI agents**, I want to recognise the mistakes my agent makes and see which file fixes each.
- As a **solo builder**, I want to see that each fix is one small file, not a process.
- As a **screen-reader user**, I want each card read as a failure and the file that fixes it.

## Content (the maintainer's copy; copy-lint: 0 FAIL, 0 WARN)
| Item | Text |
|---|---|
| Section | `<section id="why">`: the id is the header's contract (spec 002) |
| h2 | Without written context, agents guess. |
| Lead | Six mistakes agents make on real projects, and the file that stops each one. (Maintainer, 2026-12-10, spec 015: was "Whatever isn't written down, your agent makes up — confidently.", which the kit's statement in #context now says two sections later.) |

**Cards** (a typed array in the component, as asked):

| Failure (card title) | File (mono badge) | Kit fact it rests on |
|---|---|---|
| Builds features nobody asked for | `PROJECT.md` | file-guide: goals and non-goals, "agents optimise for the wrong thing" |
| Runs the wrong test command | `AGENTS.md` | file-guide: AGENTS.md must hold the exact commands |
| Generic, inconsistent UI | `DESIGN.md` | file-guide: "without it agents produce the statistically average UI" |
| Calls one thing three names | `docs/GLOSSARY.md` | file-guide: naming drift, "three names" |
| Reopens settled decisions | `docs/decisions/` | file-guide: ADRs "stop agents … improving settled choices" |
| Edits applied migrations or commits secrets | `AGENTS.md` guardrails | AGENTS.md template, "Guardrails — never": merged migrations, `.env*` and secrets |

Every claim above is in the kit, so none of it is invented. The file paths are kit facts and get checked against the kit (P6).

## Acceptance criteria
**Layout** (taste system, DESIGN.md deal)
- [x] `section.section#why` on the dealt problem ground `bg-band`, with `aria-labelledby` pointing at its h2. It sits right after the hero; one `.wrap`; heading and lead on the left grid line like every other section.
- [x] Six cards in one taste card family: three across (`span-4` each) from 1024px, two across from 640 to 1023, one column on a phone. Every row is full and one height per row. Taste card padding, radius, `--card` fill and 1px line.
- [x] One screen at 1440×900 and 1280×800 (`--h: 1`); up to two screens on a phone.
- [x] About 50 words in the section (taste: 60–80 a screen at most).

**Cards**
- [x] Each card is one item of a typed `PROBLEM_CARDS` array in `Problem.tsx`: `{ failure, file, detail?, icon, template }`. Nothing is typed into the JSX by hand.
- [x] The title is the failure (`h3`, the taste card-title token). Under it is a quiet "→" and the file in a **badge**: the taste `.badge` in JetBrains Mono, a subtle `--line` border and a faint fill. `AGENTS.md` then "guardrails" in the text face for the last card.
- [x] Each card has a real line icon from the taste `ui` set (lucide), 20px, in `--muted` (P2).
- [x] Each card links to its template in the gallery (`#template-project-md`, `#template-adr`, …; since spec 008: `#templates/PROJECT.md`, `#templates/adr.md`), so the whole card is the link: a 2px lift on hover and the drawn underline on the badge (taste motion layer). It is keyboard reachable with a visible focus ring (P8).
- [x] For screen readers each card reads "Builds features nobody asked for. Fixed by PROJECT.md": the arrow is `aria-hidden` and the words "Fixed by" are visually hidden.

**Motion** (emilkowalski-motion inside the taste rules)
- [x] Nothing moves by itself and nothing moves with the scroll: the deal keeps scroll motion for its two moments (P3).
- [x] Hover and focus only: the taste lift (2px, `--dur`/`--ease`), the badge's border deepening to `--line-strong` over 150ms, and the arrow nudging 2px right (transform only). All of it rests under reduced motion.

**Checks**
- [x] `copy-lint`, `consistency` (`card-visual`, `card-family`, `copy-headings`, `contrast`) and the layout check pass at 1440, 1280, 1024, 768 and 390 in dark and light. The only things left open are the known links to sections not built yet and the `nav-labels` WARN (P4).
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- The kit renames or moves one of these files (e.g. `docs/decisions/` becomes `docs/adr/`), or drops "Guardrails" from the AGENTS.md template → the build fails and names the card (P6).
- Long titles: "Edits applied migrations or commits secrets" takes two lines at three-up widths. The row keeps one height, so every card in it grows together.
- Light theme: the badge fill and border use tokens, so both themes are checked by the contrast check.

## Out of scope
- The `word-highlight` and `iris-opens` moments (P3).
- The template gallery the cards link to (spec 001, later). Until it's built those links are among the known missing-section FAILs.

## Open questions: decisions to make (recommendation first)
- **P1. Spec number** → `004-problem` (003 is the hero). *Recommend: yes.*
- **P2. Cards need a picture.** The taste check FAILs a group of three or more text-only cards (`card-visual`: "an inset panel with a UI fragment, a photograph or real icons"). *Recommend: one real lucide line icon per card* (e.g. `compass` for scope, `terminal` for commands, `palette` for UI, `tags` for names, `history` for decisions, `shield-alert` for guardrails). They're quiet, honest and cheap. The CDN the icon script uses is blocked here, so I'd take the same pinned package (`@iconify-json/lucide` 1.2.100, ISC) from npm, write the six SVGs to `public/icons/` and record them in `icons-credits.json`. (Alternative: a tiny UI fragment per card, e.g. a diff line. That's heavier and makes six visuals compete.)
- **P3. No moment in this section.** DESIGN.md suggests `word-highlight` for "one large statement, e.g. the problem". But that moment needs a statement of **12–40 words in a one-screen section of its own**. Your sentence has 9 words, and the cards can't share its section. *Recommend: #why stays still; `word-highlight` goes on a later statement section, decided in its own spec.* (Alternative: lengthen the sentence to 12+ words and give #why a second screen just for it.)
- **P4. Nav label "Why".** The taste `nav-labels` check wants a nav link's word in its section's heading, and "Without written context, agents guess." has no "why", so it gives a **WARN** (not a FAIL). *Recommend: keep your heading and accept the WARN.* (Alternative: rename the nav link, e.g. "Context".)
- **P5. Ground** → the dealt `bg-band` for the problem section. *Recommend: yes.*
- **P6. Check the file paths against the kit at build time.** The array stays in the component as asked, and it is exported. `page.tsx` runs a small check against `kitContent` (`PROJECT.md`, `AGENTS.md`, `DESIGN.md`, `docs/GLOSSARY.md` and the `docs/decisions/` folder in `selection.md`, plus a "Guardrails" heading in the AGENTS.md template), so drift fails `pnpm build`, the same as the hero's tree. *Recommend: yes.*
- **P7. Badge style.** DESIGN.md has no badge style of its own; it says "file names in mono". *Recommend: the taste `.badge` with mono text, a `--line` border and a 6% ink fill*, recorded in DESIGN.md as the file-name badge for the rest of the site.
- **P8. Cards link to their templates** in the gallery. It's the natural next step, and the taste lift on hover only applies to cards that link. *Recommend: yes.* (Alternative: still cards with `.m-nolift`.)

---

## Plan
- **Approach:** a Server Component `Problem.tsx` with taste section, grid and card markup (`system.css` `.card`, `.badge`), the typed `PROBLEM_CARDS` array and the six icons as `<img>` from `public/icons/`. CSS in `globals.css` under "problem (spec 004)", tokens only.
- **Files/modules:**
  - `src/components/sections/Problem.tsx` (new)
  - `src/components/ui/Badge.tsx` (add a `file` variant)
  - `src/content/kit-paths.ts` (+ test): the path check, shared with the hero's later
  - `src/app/page.tsx`, `src/app/globals.css`
  - `public/icons/*.svg`, `public/icons/icons-credits.json`
  - `DESIGN.md` (badge style; where `word-highlight` will go)
- **Data:** none from the loader beyond the existing `selection` and `templates`.
- **Tests:** the path check passes on the real kit and fails when a path or the Guardrails heading is gone. Playwright at five widths, both themes; keyboard focus on the cards.
- **Risks & rollback:** none beyond the icon download (npm); revert is one commit.

## Tasks
- [x] 1. Icons: fetch the six lucide SVGs from the pinned npm package, plus the credits → files in `public/icons/`.
- [x] 2. The path check + tests → `pnpm test` green.
- [x] 3. `Problem.tsx`, Badge `file` variant, CSS → layout and consistency checks.
- [x] 4. Hover and focus polish (emilkowalski-motion), reduced motion, both themes → screenshots.
- [x] 5. DESIGN.md, spec status, PROJECT.md status.

## Build notes (2026-12-08)
- **Icons:** `compass`, `terminal`, `palette`, `tags`, `history` and `shield-alert` came from `@iconify-json/lucide` 1.2.100 on npm. The files are in `public/icons/` with `icons-credits.json`, and the path data is in `src/components/ui/icons.ts`, drawn inline so the icons take `--muted` (the taste glyph markup).
- **Kit check:** `assertKitPaths` (`src/content/kit-paths.ts`) runs in `page.tsx` at build time. It checks each card's path against `selection.md` (folders by prefix), its template slug, and the "Guardrails" heading in the AGENTS.md template.
- **Tests:** `vitest.config.ts` was added so tests can import sections through the `@/` alias, like `tsconfig.json`.
- **Keyboard focus scrolls at once:** the taste focus check Tabs to each stop and found the first card still sliding into view, because of smooth scroll. HeaderBehaviour now sets `data-keyboard` on `<html>` while moving by Tab, and smooth scroll applies only without it, so it stays on link clicks (spec 002, C6).
- **Bands keep one screen on tablets:** taste's `backgrounds.css` gives a band `min(88svh, 860px)`, which beats `system.css`'s one-screen minimum from 640 to 1279. `globals.css` restores it there.
- **Hero fix found by the contrast check:** the tree's "+" read at 3.8:1 in light; it now mixes the accent with ink.
- **In the band** the accent takes the lit ground's accent (taste), so the arrows read blue-grey there.
- **Checks:** the layout check gives no findings at 1440, 1024, 820, 768 and 390. `copy-lint`: 0 FAIL. `consistency --quick` FAILs are only the known links to sections not built yet, plus `cta` (#why is the last section for now, with no button). WARNs: `nav-labels` (P4, accepted), `copy-headings` (the card titles are failures by design), `busy-ground` and `section-gaps` (the taste band's own grain and inset), and the earlier `copy-actions`, `moment-none`, `share-meta` and `nav`.
