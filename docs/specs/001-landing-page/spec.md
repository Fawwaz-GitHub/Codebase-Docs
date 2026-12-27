# Spec 001: Landing page
**Status:** Approved (maintainer, 2026-12-10), with two changes made by later specs: the kit's own words on why come from its SKILL.md in #context (spec 015), and the picker shows the kit's three groups (spec 007).
**Goal:** PROJECT.md goals #1, #2, #3

## Why
There's no single page to share that explains the kit and gets someone to install it. The GitHub README is good for people already on the repo but not as a first impression.

## User stories
- As a **developer building with AI agents**, I want to understand in one screen why agents need these docs, so I can decide if the kit is worth two minutes.
- As a **developer**, I want to copy the install commands in one click, so I can try it right away.
- As a **freelancer**, I want to see that it handles client work and handover, so I know it fits my projects.
- As someone **not using Claude**, I want to see that the templates work with any AI tool.

## Acceptance criteria
- [x] **Hero:** headline + one-line explanation of the problem, primary "Install" CTA (scrolls to install), secondary "View on GitHub" link. Built in spec 003.
- [x] **Why** (`#why`): agents start every session knowing nothing and guess confidently (wording from the kit, not invented). Built in spec 004 with the site's own heading and six cards; the kit's own words come from its SKILL.md, in the statement section `#context` (spec 015), in place of its PROJECT.md (maintainer, 2026-12-10).
- [x] **What's in the kit:** guide, skill, templates, examples, each linking to its folder on GitHub. Covered without a section of its own (maintainer, 2026-12-15): the five layers (spec 006) and the template gallery (spec 008) show the templates, Install (spec 010) the skill, and the footer's "The kit" column (spec 013) links the Guide, Templates and Examples at the pinned commit.
- [x] **What it writes:** the core files (`PROJECT.md`, `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`, …) with one line each, plus "AGENTS.md is the source of truth; CLAUDE.md points to it". Covered without a section of its own (maintainer, 2026-12-15): the hero window (spec 003) and How it works' "Files written" (spec 009) show the files, the #why cards (spec 004) give each its line, and #tools (spec 011) shows `AGENTS.md` as the source of truth with each tool's file pointing to it.
- [x] **File picker:** choose a project type and phase and see the files that apply, with their "when" notes. Data comes from `selection.md` via the loader. Picking a phase shows every file up to and including that phase, grouped by phase (default chosen 2026-12-08; maintainer may change). Changed in spec 007 (approved): the kit's own three groups, Add now, Add when… and Skip for now (accepted here by the maintainer, 2026-12-10).
- [x] **Template gallery:** every template in `kit/.../templates/`, rendered from the kit, with a copy button and a link to the file on GitHub. Built in spec 008; on the page since the kit v0.2.0 bump (2026-12-10).
- [x] **Three jobs:** set up, audit, phase upgrade, each linking to its fictional example. Built in spec 009 (#how-it-works); on the page since the kit v0.2.0 bump (2026-12-10).
- [x] **Every tool** (`#tools`): see [spec 011](../011-tools/spec.md) (`AGENTS.md` in the centre of the taste hub, each tool's own file pointing to it; after How it works, before Install). Built; on the page after How it works, before Install.
- [x] **FAQ** (`#faq`): see [spec 012](../012-faq/spec.md). Nine questions, our answers drawn from the kit's docs and checked against them at build, with FAQPage JSON-LD. Open from 1024 (taste); an accordion below 1024 (maintainer, 2026-12-09, F1). Built; on the page after Install.
- [x] **Install:** built in [spec 010](../010-install/spec.md), on the page since the kit v0.2.0 bump (2026-12-10) (tabs Claude Code · Claude app · Any other tool, read from the kit README, with the `.skill` download, the plugin as the alternative, and "Your first 5 minutes").
- [x] **Close + Footer:** built in spec 013 (`docs/specs/013-cta-footer/`): one `footer.closing` with the close ("Install the skill", "Star on GitHub") and the footer (the kit's Guide, Templates, Examples, GitHub and license, the pinned version from `plugin.json`, the site's PROJECT.md line, the maker, the icon credits). The "issues only, no PRs" note was dropped (spec 013, C9: the FAQ links issues).
- [x] All kit facts come from `src/content/`; none are hard-coded in components. Checked 2026-12-15: every kit file name, path, count, command, version and link in `src/components/` comes in as a prop from `src/content/` or is checked against the kit at build (`assertKitPaths`, `assertLayers`, `heroTree`). The one gap, the hero's example name, moved to `src/content/hero.ts` with a check against the kit's `examples/`. "2 minutes" in the Install heading is the maintainer's own claim, not a kit fact (spec 010, I7).
- [x] **Section ids are fixed by the header (spec 002):** `why`, `picker`, `templates`, `install`, `faq`. Each heading starts with its nav word (taste `nav-labels`). The problem section is `#why`. Checked 2026-12-15: all five ids are on the page and each nav link lands on its section. Install and FAQ start with their nav word; Why, Picker and Templates keep the maintainer's headings with the `nav-labels` WARN accepted (spec 004 P4, spec 007 K9, spec 008 G10).
- [x] Works without JS (except copy), passes AA contrast in all themes, keyboard-navigable, no layout shift. Checked 2026-12-15 on the built page:
  - **Without JS** (1440, 390): every section shows its content; only what's meant to wait for a choice is hidden (the picker's other answers, unopened templates, tab buttons whose panels stack). The Copy buttons stay and do nothing.
  - **AA contrast** (axe, WCAG 2.1 AA, dark and light at 1440, 1024 and 390, a gallery row hovered): 0 violations, after the open or hovered gallery row's grey text was turned to the ink (it was 4.1:1).
  - **Keyboard** (Tab through the page at 1440 and 390): the skip link first, a visible ring on every stop, none hidden or under the header.
  - **Layout shift** (Chrome's largest session window, loading and wheel-scrolling the page): 0.001 at 1440, 1024 and 768 once the iris moment's ring is painted instead of resized (maintainer, 2026-12-15; it was 0.15–0.22). 0.033 on a phone, from the Google Fonts swap (`display=swap`, the taste skill's link), under Chrome's 0.1 "good".
- [x] Unique title, meta description and Open Graph image. Checked 2026-12-15: one `<title>`, the description, `og:title`/`og:description`/`og:url`, a 1200×630 `og:image` (`/og.png`, drawn at build, spec 014) and the Twitter large card; every URL from `SITE_URL`.

## Edge cases
- Clipboard API blocked → text stays selectable, button shows nothing misleading.
- Very narrow screens (320px) → code blocks scroll horizontally, never wrap commands mid-token.

## Out of scope
- Extra pages (per-example pages, the full rendered guide), blog, newsletter, analytics. Each needs its own spec.

## Open questions
- None on design: colours and fonts are settled in DESIGN.md.
- Headline copy: write it, or provide options for the maintainer to pick?
- Domain and analytics (PROJECT.md TODOs).
