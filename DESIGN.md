---
name: codebase-docs-kit website
design_system: design-taste-frontend (tasteskill 2.5.1)
tokens_source: src/app/layout.tsx (:root block printed by `start.mjs brand`) + public/assets/system.css
---

# DESIGN.md
**The taste skill (`design-taste-frontend`) is the design system for this site. Follow it; don't override it.**
Its rules, layout system, motion layer and checks win over anything here. This file only records **what was dealt for this page** and the brand inputs, so every session builds the same page.
If this file and the code disagree, the code wins. Then fix this file.

## Kind and brief
- **Kind:** software (developer tool) · `data-type="software"`, `site-kind` software.
- **What is sold:** a free, open source docs kit for AI coding agents (a Claude skill + templates).
- **Main action:** Install the skill. Secondary: View on GitHub.

## The deal (run 2026-12-08; build exactly this)
| Part | Dealt |
|---|---|
| Hero | **collage**: text left (span 5), the product's main window right (span 6) on a lit ground, cut by the frame's right and bottom edges, one small result card over its lower-left corner |
| Product UI in the window | one `app-frame` with live HTML: Claude Code running the skill and writing `AGENTS.md` / `PROJECT.md`. The small card shows the finished file list |
| Lit ground | `sky` (`<html data-ground="sky">`) |
| Effect (the one) | `silk-folds`, in the hero's art frame (`[data-visual]`); under 640px its CSS still (spec 014, L9) |
| Moments | 1. `iris-opens` on #why (section transition, from the hero's ground; spec 015) · 2. `word-highlight` on #context (the kit's own statement, 35 words, in a one-screen section of its own; spec 015) |
| Section grounds | hero `bg-mist` · problem `bg-band` · the rest plain |
| Nav · footer · close | `nav-mega` · `footer-columns` · `close-type` |
| Rhythm · buttons · mark | `surface-pairs` · `arrow` · `initial` |
| Type | `suse`: SUSE (display + text) + JetBrains Mono |
| Radius | `sharp` (developer tools) |

Re-dealing needs a reason the skill accepts (a clash or a failed check). Record any new deal here.

## Colour
The client's own colours go through `start.mjs brand`, not a dealt palette:
`--bg #071317` (Midnight Edition) · `--ink #E8F1F2` · `--accent #02A0A0` (Traditional Turquoise) · type `suse` · radius `sharp`.
Keep the printed `:root` block as it is (`--p-bg`, `--p-surface #101c20`, `--p-muted #808b8e`, `--p-accent`, `--p-action`, and the `--p-inv-*` light band). Use only the system's tokens; never raw hex.
- **One accent:** turquoise. Pastel Orange `#FFBD65` is **dropped** (maintainer, 2026-12-08): the brand command takes one accent.
- **Themes: dark (default), light, system** (spec 002, maintainer decision 2026-12-08). Both palettes are printed by `start.mjs brand` and kept as printed in `layout.tsx`:
  - dark: `--bg #071317 --ink #E8F1F2 --accent #02A0A0`
  - light: `--bg #F3F8F8 --ink #071317 --accent #027D7D` (turquoise darkened for contrast; buttons are `#027d7d` with `#f3f8f8` text, 4.6:1)
  - `<html data-theme="dark|light">` is set before first paint from `localStorage.theme` (`light`, `dark` or `system`; default system). Without JS, `prefers-color-scheme` decides.
  - `surface-pairs` still adds inverse bands (`--p-inv-*`) in both themes.
  - The hero effect (`silk-folds`) and `sky` ground were checked in light when the hero was built (spec 003): both read well, no re-deal.
- **Checked:** dark: muted on bg 5.4:1, muted on surface 5.0:1, accent on surface 5.4:1, inverse muted 5.8:1, Midnight on turquoise buttons 5.9:1. Light: ink 17.6:1, accent 4.6:1, buttons 4.6:1. The gate re-checks all text contrast.

## Typography
SUSE for headlines and text, JetBrains Mono for code, commands and **every file name** (`AGENTS.md`, `docs/specs/`).
Loaded from Google Fonts with `display=swap`, using the exact `<link>` lines `start.mjs` printed (the taste skill's rule). Sizes, weights (display 500 on tech) and tracking come from `system.css` and the `:root` block. Don't set them by hand.

## Layout
The taste system: one `.wrap` per section (1280px wide, 80px gutters at 1440; 24px at 390), **one section per screen** (`--h: 1` or `2`), the hero alone on the first screen, equal left and right edges, ~60–80 words per screen. The earlier 1100px max width was dropped for the system's 1280px column (maintainer approved, 2026-12-08).

**Hero** (spec 003): the dealt collage. The window shows the kit's fictional `fitzone-booking` repo with the six files arriving once, one by one (CSS only). The small card shows the skill's three steps (the taste step loop) from 1280 up; below that the window shows alone. The text takes six columns from 1024 to 1439 so the h1 stays at 3 lines.

**Problem** (spec 004, `#why`): `bg-band`, the dealt `iris-opens` from 640px (spec 015: an inset panel in the hero's ground opens a disc onto the band, every block appearing whole, done before the section's top is a fifth of the screen down; phones and reduced motion show the section at once; the moment's 1px accent ring is painted from its own `--mo-r` on the stage, not resized, so scrolling causes no layout shift: maintainer, 2026-12-15, spec 001), the heading and one line, then six linked failure → file cards (three across from 1024, two from 640, one on a phone), each with a lucide icon. Still: hover and focus only. The content is centred in the band (taste `section-gaps`); two phone screens (`--hm: 2`).

**Statement** (spec 015, `#context`, plain ground, one screen at every size, after #before-after): the dealt `word-highlight` on the taste page model's markup. A small grey label "Why the kit exists" over one `<blockquote>` (cite: SKILL.md at the pinned commit) holding the first three sentences of the kit's SKILL.md why paragraph, read at build time; "removes those guesses" in `<strong>` turns to the accent. The block sits mid-screen; the words rest at half ink and turn to ink as they cross the screen (`to: 0.75`, so the section's top frame shows them finished; at 320×640 the statement fills the screen and finishes a little later). No nav link. Both moment hosts render their inside as static HTML (as #tools does), because the moments change their DOM as the page loads, maybe before React hydrates.

**Before / after** (spec 005, `#before-after`, plain ground): the same prompt without and with docs. From 1024 two panels side by side, each a `.frame` screenshot with numbered marker discs (24px, action colours, mono numerals), its numbered notes and a scrollable text version. Below 1024 the taste tabs "Without docs" / "With docs"; without JS both panels stacked. Hovering or focusing a note lights its marker (a ring, plus a 1.15 scale unless reduced motion; 160ms, `--ease`). Two screens where both panels show once a real screenshot is in. From 1024 the two panels share rows (label, screenshot, notes, text), so both columns' notes and text start on one line whatever each screenshot's shape, and the text versions take the room left in the two screens (the taste `.fill`); below 1024 one panel shows at a time and the section grows with it. Missing media shows labelled placeholders, which the taste guard outlines in red on purpose.

**Five layers** (spec 006, `#layers`, plain ground): from 1024 a staircase of five equal columns rising from Why (one `--rise` a step, one SVG stair line, layer 1's tread in the accent), the callout on the margin above step 1 with a short accent leader; files visible at rest as file-name badges, hover or focus lights a layer's step and dims the rest to 60% (2px rise unless reduced motion, 180ms). Below 1024 a native `<details>` accordion with layer 1 open, the small stair above it lighting the open layers' steps; nothing animates height.

**File picker** (spec 007, `#picker`, plain ground, `--h: 2`): one `.frame` holding the tool. Two fieldsets of native radios styled as taste `.tab` pills (44px, the checked one in the action fill, the taste press), with Copy as checklist (the `arrow` secondary) on the right from 1024. Below that, three groups: Add now (wider), Add when… and Skip for now, side by side from 1024 and stacked below. Each item is one linked row: file-name badges, a note, the kit's Why and the trigger or reason. A long answer scrolls inside its group from 640 so the section keeps its screens; on a phone the section grows. From 1024 the frame is the section's `.fill` (taste): it runs to the foot of the two screens whatever the answer, so a pick never moves the page and a long answer shows most of its rows; a short one leaves room inside the frame (the gate's `empty-area`, kept: the room is the longest answer's). All 20 answers are in the HTML, folded into one list per group: each distinct row is written once with the pairs it shows for (`data-on`), and CSS shows the checked pair's rows (maintainer, 2026-12-10: 430 rows became 92, 4 kB gzipped). A shown answer fades in over 160ms, rising 4px; it rests under reduced motion.

**Template gallery** (spec 008, `#templates`, plain ground; two screens from 1024, one below and growing when a template is open): one `.frame`. From 1024 the list (a third: file-name badge with its phase at the row's right end, the kit's Why, a 2px accent bar on the current one) beside the viewer; below 1024 the list, then the picked template full width with "← All templates". CSS `:target` on `#templates/<file>` picks the viewer, so it works without JS. The viewer: the file name, its phase, where it goes and its line count; the actions (Copy as the primary, Download .md and View on GitHub as `arrow` secondaries) above the taste tabs Rendered / Markdown, each pane scrolling inside itself from 1024. From 1024 the frame is the section's `.fill` (taste): it runs to the foot of the two screens, the list scrolls inside its third and the open view takes the height left under its head and actions. Rendered is `.snippets.prose` (headings from h4, tables, list markers in the grey, a heading closer to its own text than to the text before it); Markdown is our own highlighter (`md-*` spans in the system's tokens). Only the first template's views are in the page; the others load from their prebuilt views (`/kit-files/views/templates/<file>.json`) when opened, and without JS they link to the file on GitHub (maintainer, 2026-12-10). "Show filled example" is a switch (36×20, the action fill when on) that loads the example's prebuilt views; without JS it's a link to the example on GitHub. A shown viewer fades in over 160ms, rising 4px; it rests under reduced motion.

**How it works** (spec 009, `#how-it-works`, plain ground; two screens, phones too): the h2 "What the skill does", one line, the taste tabs Set up · Audit · Phase upgrade, and the principles strip at the section's foot (four lucide icons in `--muted`, ink text, no rule; 4 across from 1024, 2×2 below). A panel from 1024 is two halves: the example in a line (kit text), "You ask" (the kit's prompt, mono, in a box with a 2px accent edge), 3–5 numbered steps (mono numerals in a `--r-sm` square), Files written (linked file-name badges; plain mono names on a phone) and "See the full example on GitHub"; beside it a `.frame` terminal: a slim bar (three dots, the file path in mono), 14 whole lines of the real file in the gallery's Markdown view (headings in the ink here for contrast), and a footer bar "N more lines in …". A phone shows the first 8 lines. A shown panel fades in over 160ms, rising 4px; it rests under reduced motion. Nothing types or loops in the terminal.

**Install** (spec 010, `#install`, plain ground; one screen from 640, two on a phone): the h2 "Install the skill in 2 minutes" with the taste tabs Claude Code · Claude app · Any other tool on its line from 1024 (below it under 1024), then "Your first 5 minutes" right under the panel (an h3 at the card size in the ink, like every h3 on the page) (four linked file-name badges with the kit's line under each in the ink; 4 across from 1024, one row per file at 640–1023, stacked on a phone). A panel from 1024 is two halves, each step's words (mono numeral in a `--r-sm` square, the kit's sentence, a grey note) beside its command, top-aligned; below 1024 the command comes under its step. Step 1 is the `arrow` primary "Download the skill" with the file, version and size in grey beside it (the Claude app tab has the secondary). Commands are `CodeBlock`s: a compact card with the command and Copy on one row (the bar with a title only for a file, as the `CLAUDE.md` pointer); from 640 a command never wraps and scrolls sideways, on a phone it wraps and Copy sits under it. Short laptop screens (≤820px tall) set the steps closer. A shown panel fades in over 160ms, rising 4px; it rests under reduced motion. Without JS the three panels stack under their tool names and the section grows.

**Every tool** (spec 011, `#tools`, plain ground, one screen at every size): the h2 "One source of truth, every tool.", one `.panel` holding the taste hub (`assets/diagrams`, loaded in `layout.tsx`, ~37 kB approved): `AGENTS.md` in the ink core, four spokes as small cards (the file name in mono over "Tool · points to AGENTS.md"), rings round the centre and the default comet pulse on a 3.2s cycle with the system's pause disc. Under 640 the hub can't hold four long file names, so a second panel shows the same facts as the taste tree's outline (`AGENTS.md`, then one card row per file), held still as diagram.js holds every phone diagram. Then the kit line in the ink and "Which tools read AGENTS.md?" as a `.link` to agents.md. **No logos or icons here** (maintainer, 2026-12-09): the diagram is text only, which overrides taste house rule 7 (real full-colour icons) for this section. The tool list and a source per claim live in `src/content/tools.ts`, checked against the kit's file guide at build. Without JS the same facts show as a list inside the box. The `.dg` box is static HTML (`dangerouslySetInnerHTML`) so React never hydrates what diagram.js redraws.

**FAQ** (spec 012, `#faq`, plain ground, after #install): the taste `faq` recipe. From 1280 the split on the hero's lines: the h2 "FAQ about the kit", the grey line "Not answered here? Ask on GitHub." and the `.link` "Open an issue" (the kit's issues) on span 5; the nine rows from column 7 (span 6), each a native `<details>` with the question in an `h3` inside `<summary>`, the answer in the ink (64ch, file names mono) and a 1px rule closing it. 1024–1279: the heading on one row over the list (six columns are too narrow for two screens). Two screens from 1024. **Below 1024 an accordion, all closed** (maintainer, 2026-12-09, F1: this overrides taste's "FAQs open, no accordion" there and costs the checker's SR-2 `section-height` FAIL, as the five layers do): 44px summaries with a lucide chevron that turns 180° over 160ms, an opened answer fading in over 160ms and rising 4px; one screen closed, growing as rows open; nothing animates height and everything rests under reduced motion. The list is `.faq-list`, not taste's `.faq`, because `system.js` locks every `.faq` `<details>` open; `.faq-list` copies its look. Without JS the desktop shows every answer (CSS) and the phone's rows open natively. The same entries emit the FAQPage JSON-LD.

**Close and footer** (spec 013, after `</main>`): the taste `footer.closing`, one screen from 640 (a phone grows past one screen and doesn't take two, which would leave the first half empty), whose `.wrap` holds the dealt `close-type` and the dealt `footer-columns`. The close: the h2 "Give your agent the context it's missing." on the left line, the line "Free and open source, MIT licensed." (the license read from the kit), one normal-size primary "Install the skill" (→ `#install`) with "Star on GitHub" as the `arrow` `.link` beside it (C1: one button; the full-width `btn--xl btn--wide` bar was dropped, maintainer 2026-12-27). From 1280 the close and footer keep at least one screen and grow with their content on a short window, so the footer's columns never lie over the close. The footer: the company block (the `initial` mark, the name and the lede "Markdown docs that give AI agents context.") on span 5 from 1024, and one column "The kit" (Guide, Templates, Examples, GitHub, MIT License, all at the pinned commit) from column 7 to the right edge (split-pair); at 1024–1279 its five links sit on one row so the close keeps one screen. The legal row: "Kit version v…" (the pinned release, linked when found), the PROJECT.md line, "Made by Mohammed Fawwaz", and the credits line last ("Icons: Lucide (ISC)"). Motion is the taste layer's: the button steps and presses, the column's links draw their underline, and the legal row's links draw theirs too (`.m-link--bare`) and turn to the ink; nothing enters on scroll.

**Share card** (spec 014, `/og.png`, 1200×630, drawn at build by `src/og/share-image.tsx`): the dark palette as printed. On the left: the `initial` mark and `codebase-docs`; the hero's h1 in SUSE 500 at 66px over three lines; and a grey foot line, "Markdown docs for AI coding agents · v0.2.0 · MIT" (version and license read from the kit). On the right: a `--surface` panel with a 1px line holding the hero's `fitzone-booking` tree in JetBrains Mono, folders in the muted grey and files in the ink, each after a small turquoise square. No photographs and no effect. The fonts are committed OFL `.woff` files for this image only (`src/og/fonts/`). The favicon is the same mark (`icon.svg`, `favicon.ico`).

**Header** (spec 002): the taste `nav-mega` bar at **64px** (`--nav: 64px` from 640px up; 56px on a phone, as taste sets it). The bottom hairline shows only after scrolling. **The bar is glass** (maintainer, 2026-12-27; this overrides taste's "opaque, no blur" header): the page shows through, blurred (18px, saturate 1.6) under a 72% tint of the page's ground; its secondary text (the star count, the theme icons) is 80% ink so it keeps 4.5:1 over any section (measured: 4.6:1 dark, 8:1 light at worst). It turns opaque where the browser can't blur, under `prefers-reduced-transparency`, and while the phone's menu sheet is open. Its Install button is distilled: no arrow, 40px tall from 1024 (44px on a phone). The section on screen is marked with the taste "current" line (`aria-current="location"`). Native smooth scroll on link clicks, off under reduced motion and while moving by keyboard (`data-keyboard`, spec 004). Below 1024px: logo + Install + menu sheet. Templates opens the one small menu (template file names).

## Components
Sections are Next.js components in `src/components/sections/` (one file each). Shared UI is in `src/components/ui/` (Button, CodeBlock with copy, Tabs, Badge, Card, ThemeToggle). Both **take the taste starter's markup and classes** (`public/assets/starter.html`, `public/assets/ui/*`, `public/assets/system.css`). They are thin React wrappers, not a second design system.
- Buttons: the dealt `arrow` style, one button pair across the page; labels are a verb + object ("Install the skill"). The header's Install goes without the arrow (`<Button arrow={false}>`, maintainer 2026-12-27).
- Cards: one card family (`cards.md`). Feature cards show UI fragments, real icons (`icons.mjs`), or pulsing diagram cards (0–2).
- Tabs: the system's tabs (keyboard, never timed).
- **File-name badge** (spec 004): `<Badge tone="file">` → the taste `.badge` shape in JetBrains Mono, `--r-sm` corners, a 1px `--line` border and a 6% ink fill. It's for every file or folder name shown as a tag. Inline file names in running text stay plain mono (`code.file`).
- **Icons:** interface glyphs come from the taste `ui` set (lucide), drawn inline in `--muted`; see `public/icons/icons-credits.json`.

## Motion
The taste motion layer (`assets/motion`), never stripped or overridden:
- The hero enters once on load (`data-enter`), from 640px up. **Under 640px the hero shows at rest and the effect shows its CSS still** (maintainer, 2026-12-10, spec 014 L9 option 4: mobile Lighthouse Performance went from 74 to 96). This overrides taste house rule 5's "every hero enters" on phones only. It uses the kit's own switches: the head line skips `m-enter`, and `fx.js` `config.forceFallback` is set before `system.js` runs. Neither kit file is edited.
- Hover: linked cards lift 2px, buttons step on hover and press on click, underlines draw.
- Card loops cycle in 2.5–4s and restart on hover. Anything that runs past 5s gets a pause button.
- The two dealt moments, each in its own section. Nothing else moves with the scroll.
- Everything rests under `prefers-reduced-motion`. At most four live WebGL contexts.
- A section's shown-panel fade (picker rows, gallery viewer, the how-it-works and install tabs) runs only after a visitor acts in that section (`data-picked`, `Interacted.tsx`), never when the section first renders. Below the hero, sections use `content-visibility: auto` (spec 014), so a fade on render would be a fade on scroll.
Polish with `emilkowalski-motion` only inside these rules.

## Copy
The taste skill's copy layer (`copy.md`, `copy-voice.md`), checked with `copy-lint.mjs`:
- The h1 names the category and the buyer.
- One hard fact on the first screen (e.g. "10 templates" or "v0.1.0", read from the kit).
- A noun in every heading.
- No invented quotes, users or figures.

## Checks (part of done)
Built page `out/index.html`, run with `--root out`:
- During fix rounds: `copy-lint.mjs`, `consistency.mjs`, `public/assets/layout/check.mjs`, `shoot.mjs`, `perf.mjs`.
- Done means `gate.mjs` ends in `GATE: PASS` (or `OPEN` with each waiver reasoned in `.taste-skill/waivers.json`).

These need the taste skill installed (`npx skills add Leonxlnx/taste-skill`).

## Tailwind
`src/app/globals.css` loads Tailwind's theme and utilities only (no preflight), with its colours and fonts cleared, and never generates `start-*` (it would clash with the taste grid's `start-N` classes). The only colour utilities are the taste tokens (`bg-bg`, `text-ink`, `text-muted`, `bg-card`, `border-line`, `text-accent`, `bg-action`…). Use them for small layout glue. Taste classes come first and win.
