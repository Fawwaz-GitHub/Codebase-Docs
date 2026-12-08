# Spec 001: Site header
**Status:** Draft (needs maintainer approval, including the decisions in "Conflicts with the taste skill")
**Goal:** PROJECT.md goal #2 (install and GitHub one click away from everywhere) · #1 (orientation)

> TODO: numbering clash. `docs/specs/001-landing-page/` already uses 001. Rename this to `002-header`, or make the landing page `000-landing-page`? (I'd rename this one to 002.)

## Why
Visitors land anywhere on a long one-page site. The header keeps the two actions that matter in reach (Install, GitHub) and shows where they are on the page, without taking space from the content.

## User stories
- As a **visitor**, I want to jump to any part of the page (Why, Picker, Templates, Install, FAQ) so I can skip what I already know.
- As a **developer ready to try it**, I want the Install button visible at all times, on every screen size.
- As a **visitor deciding whether to trust it**, I want to see the GitHub repo and its star count.
- As a **visitor with a light editor and OS**, I want to pick light, dark or system theme.
- As a **keyboard or screen-reader user**, I want the mobile menu to trap focus and close with Esc.

## Content
| Item | Detail |
|---|---|
| Logo | Text "codebase-docs" in the display face, after the dealt `initial` mark (a "c" tile). Links to `#top` |
| Links | Why → `#why` · Picker → `#picker` · Templates → `#templates` · Install → `#install` · FAQ → `#faq` |
| Theme toggle | Light / Dark / System |
| GitHub | GitHub mark + "GitHub" + star count of `Fawwaz-GitHub/codebase-docs-kit`, e.g. "★ 128". Links to the kit repo |
| Primary | "Install" → `#install` (taste `btn--primary` with the drawn arrow) |

The section ids are **contracts**. The taste checker (`nav-labels`) wants each link named after its section's heading, so the Why/Picker/Templates/Install/FAQ sections must use these ids and headings that start with these words. FAQ is a new section; spec 001-landing-page doesn't list it yet.

## Acceptance criteria
**Layout and look** (taste `nav` markup and classes; `DESIGN.md`)
- [ ] `header.nav` > `.wrap.nav__bar`: logo on the left line, links, `.nav__actions` (theme toggle, GitHub, Install) on the right line. Fixed, opaque, full width, on the page's `.wrap` edges.
- [ ] Height ≤ 64px (see conflict C1).
- [ ] A 1px `--line` border appears under the bar once the page has scrolled more than 8px, and goes again at the top (see C2). Opacity only, 160ms ease-out; none under reduced motion.
- [ ] The link of the section on screen is marked: ink colour plus the taste "current" 2px line under the word, set with `aria-current="location"`, using IntersectionObserver. Exactly one link or none (none in the hero). It updates without animation (the taste "still" rule).
- [ ] Clicking a link scrolls smoothly to the section (native `scroll-behavior: smooth`), instant under `prefers-reduced-motion`. The heading isn't hidden under the bar, and the URL hash updates.
- [ ] Links and buttons answer the pointer with the taste motion layer (drawn underline 150/120ms, button step and press). No new easings: one motion language.

**GitHub stars**
- [ ] Fetched once **at build time** from `api.github.com/repos/Fawwaz-GitHub/codebase-docs-kit` (`stargazers_count`). 5s timeout; uses `GITHUB_TOKEN` if set (rate limits), and works without it.
- [ ] Any failure (network, timeout, non-200, bad JSON, rate limit) → the count is **hidden**, the button still shows, and the build passes with a one-line warning. Never fails the build.
- [ ] Count formatted compactly (`1.2k` from 1,000 up), with `aria-label="GitHub, 128 stars"`. Only the real number, never a placeholder.

**Theme toggle** (see C3)
- [ ] Three options: Light, Dark, System. Default **System**. The choice is saved in `localStorage` (`theme`).
- [ ] An inline script in `<head>` sets `<html data-theme>` before first paint, so there's no flash. System follows `prefers-color-scheme` live.
- [ ] A segmented control (`role="radiogroup"`, three 44px icon buttons with `aria-label`s and visible names on focus or hover).
- [ ] Both palettes are printed by `start.mjs brand` (values below). Light: bg `#f3f8f8`, ink `#071317`, accent/action `#027d7d`, action-ink `#f3f8f8` (17.6:1, accent 4.6:1, buttons 4.6:1). `theme-color` meta follows the theme.

**Mobile (< 768px)** (see C4)
- [ ] The bar shows logo + Install (`btn--sm`) + menu button (`.nav__toggle`, 44×44, `aria-expanded`, `aria-controls`).
- [ ] The menu opens the taste sheet with the 5 links (56px rows), the theme toggle and GitHub at its foot.
- [ ] Esc closes it and returns focus to the menu button; a click on any link in it closes it (taste `system.js` already does both).
- [ ] While it's open, focus is trapped in the header (Tab and Shift+Tab cycle inside it), `main` and `footer` are `inert`, and the page doesn't scroll (`nav-locked`).
- [ ] Opening and closing: the sheet fades and drops 6px in 200ms, out in 120ms (taste nav timing), instant under reduced motion.

**Accessibility and checks**
- [ ] Skip link is the bar's first child (taste). `<nav aria-label="Main">`. Every control has a name. Tap targets ≥ 44px on a phone. Visible focus ring, never hidden under the bar.
- [ ] Works without JS: links jump (no smooth scroll); the theme follows the system; the sheet (needs JS) falls back to the links shown in the bar, wrapping allowed.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass. Taste checks on the header: `consistency.mjs --quick` with no header FAILs (`nav-*`, `tap-size`, `focus-hidden`, `menu-toggle`, `a11y-name`). Links to sections not built yet are expected to fail `links` until those sections exist.

## Conflicts with the taste skill (decide before I build)
You asked me to follow the taste skill. These parts of this brief contradict it, so I'm not choosing for you. Each has a recommendation.

| # | Your brief | Taste skill | Recommendation |
|---|---|---|---|
| C1 | ≤ 64px tall | `--nav` 72px desktop / 56px phone | **64 / 56**, set once with `--nav: 64px` from 640px up. Everything taste does reads `--nav`, so padding and anchors stay right |
| C2 | Border appears after scrolling | "The header looks the same at every scroll position"; checker `nav-family` | **Do it as you asked**, as subtle as the spec says (hairline, opacity). Risk: a `nav-family` WARN/FAIL that I'd waive with a reason |
| C3 | Light / dark / system toggle | One printed palette; `DESIGN.md` says dark page only (you approved that) | **Add it**, with both palettes printed by `start.mjs brand` (light values above). The dealt `silk-folds` effect and `sky` ground were dealt for dark, so the light theme may need a re-deal of the effect palette (`effects.mjs --palette light`). Updates DESIGN.md |
| C4 | Sheet below 768px | Sheet below 1024px | **1024px (taste)**. At 768–1023 the 5 links + toggle + GitHub + Install don't fit one line, and wrapping links are a listed taste mistake. Your list (logo + Install + menu) applies below 1024 |
| C5 | Plain anchor links | Dealt `nav-mega`: at least one word opens a full-width menu | **Templates gets a small menu**: plain columns listing the 10 template file names from the kit loader, each linking to that template in the gallery. No picture card ("small menus" variant). Alternative: re-deal the nav |
| C6 | Smooth scroll | Native scroll, `scroll-behavior: auto`; no scroll libraries | **Native CSS smooth scroll** only on link clicks, never a library, off under reduced motion |
| C7 | Focus trap | `system.js` handles the sheet: "write no second script" | **Add a small trap** in the header's own client component. It only adds the trap and `inert`; `system.js` keeps Esc, link-close and `aria-expanded` |
| C8 | Install visible in the phone bar | At 390: logo left, toggle right, actions in the sheet | **Do it as you asked** (it fits: ~150 + 96 + 44px in 342px). The sheet's foot then omits the duplicate Install (taste: one action once per screen) |

## Edge cases
- GitHub API rate-limited or offline during build → no count, build passes.
- `localStorage` blocked (private mode) → the toggle still works for the session; falls back to System.
- Hash in the URL on load (`/#templates`) → that link is current at once.
- Resize from phone to desktop with the sheet open → the sheet closes and `inert` is removed.
- Reduced motion → no smooth scroll, no border fade, no sheet animation.
- Two sections on screen at once → the one crossing the line just under the header wins.

## Out of scope
- The sections themselves (Why, Picker, Templates, Install, FAQ); the footer.
- Search, version switcher, announcement bar (taste: never a bar above the header).
- A live (client-side) star count.

## Open questions
- C1–C8 above.
- Spec number (top of this file).
- Star count source: the kit repo (as written), not this site's repo, correct?

---

## Plan
- **Files**
  - `src/components/sections/Header.tsx`: Server Component, taste `nav` markup; reuses `Button`. Gets `stars: number | null` and the template list as props.
  - `src/components/sections/HeaderBehaviour.tsx`: `"use client"`. Scrolled state (`data-scrolled` on `.nav`), current section (IntersectionObserver), focus trap and `inert` while `.nav.is-open`. Observers are cleaned up on unmount.
  - `src/components/ui/ThemeToggle.tsx`: `"use client"`, new shared UI (DESIGN.md: add to `ui/` first).
  - `src/content/github.ts`: `getStarCount()`, a build-time fetch with zod validation, timeout and catch-all → `null`.
  - `src/app/layout.tsx`: theme pre-paint script; the light `:root` block under `[data-theme="light"]`; `data-theme` on `<html>`.
  - `src/app/page.tsx`: `<Header />` before `<main>`.
  - Small page CSS in `globals.css` (`@layer components`) only for: scrolled border, current-link line, `--nav: 64px`, the segmented toggle.
- **Data:** stars from the GitHub REST API at build; template names from `kitContent.templates`.
- **Motion** (emilkowalski-motion within taste): transform and opacity only; 120–200ms; one ease (`var(--ease)` from system.css); `prefers-reduced-motion` turns all of it off.
- **Tests:** unit tests for `getStarCount` (ok, non-200, bad JSON, timeout → `null`) and the compact formatter. A Playwright check at 1440 and 390: border on scroll, current link, sheet open, Esc, focus trap, theme persistence.
- **Risks & rollback:** the header is one component in `page.tsx`. Removing it reverts. Theme work touches `layout.tsx`; the dark palette stays the default.

## Tasks
- [ ] 1. Resolve C1–C8 and the spec number; update DESIGN.md (theme, `--nav`, nav notes).
- [ ] 2. `getStarCount` + formatter + tests (build passes offline).
- [ ] 3. Theme: light `:root` block, pre-paint script, `ThemeToggle` (keyboard + persistence).
- [ ] 4. `Header` markup with taste classes, logo, links, Templates small menu, actions.
- [ ] 5. `HeaderBehaviour`: scrolled border, current section, focus trap/`inert`.
- [ ] 6. Mobile bar and sheet below the agreed breakpoint.
- [ ] 7. Checks: typecheck, lint, test, build, Playwright at 1440/390, taste `consistency.mjs --quick`.
