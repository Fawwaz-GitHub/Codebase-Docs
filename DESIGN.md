---
name: codebase-docs-kit website
tokens_source: src/app/globals.css   # Tailwind v4 @theme tokens (TODO: verify path after scaffolding)
---

# DESIGN.md
Real token values live in `src/app/globals.css` (Tailwind v4 `@theme`). This file explains how to use them.
If this file and the code disagree, the code wins. Then fix this file.

## Principles
1. **Developer-focused.** It's a site about Markdown files for people who live in editors. Show real file names, real commands and real template text, not illustrations or adjectives.
2. **Calm.** Lots of space, few colours, no decorative motion. Nothing moves unless the user did something.
3. **High contrast.** Text meets WCAG AA in both themes, and body text aims for AAA (7:1).
4. **One accent.** Turquoise marks what you can act on: links, the primary button, the active tab, focus. Everything else is neutral.
5. **Install is always one click away**: in the hero and again at the end of the page.

## Colour (semantic tokens only, never raw hex)
Brand: **Midnight Edition `#071317`** (dark ground) · **Traditional Turquoise `#02A0A0`** (the one accent).
**Pastel Orange `#FFBD65` is parked.** The one-accent rule leaves no job for it. TODO: maintainer to confirm dropping it, or name the single job it gets.

| Token | Use | Dark (default) | Light |
|---|---|---|---|
| `bg` | Page | `#071317` | `#FFFFFF` |
| `bg-subtle` | Alternating sections, cards, code blocks | `#0D2024` | `#F3F8F8` |
| `bg-muted` | Hover, inline code and file-name chips | `#14292E` | `#E6EFEF` |
| `fg` | Headings, body | `#E8F1F2` | `#071317` |
| `fg-muted` | Secondary text | `#9BB0B3` | `#4A5D60` |
| `border` | Dividers, card outlines (decorative) | `#2A4146` | `#C9D6D8` |
| `accent` | Primary button fill, active tab, focus ring | `#02A0A0` | `#02A0A0` |
| `accent-fg` | Text on an `accent` fill | `#071317` | `#071317` |
| `accent-text` | Links and turquoise text | `#02A0A0` | `#027D7D` |
| `code-bg` / `code-fg` | Code blocks (dark in both themes) | `#0D2024` / `#E8F1F2` | `#071317` / `#E8F1F2` |

Only the two brand hexes are the maintainer's. The neutrals and `#027D7D` are derived for contrast.
**Checked contrast:**
- `fg` on `bg`: 16.4:1 (dark), 18.8:1 (light).
- `fg-muted`: 8.3:1 (dark), 6.9:1 (light).
- `accent-text`: 5.9:1 (dark), 5.0:1 on `bg` and 4.6:1 on `bg-subtle` (light).
- Midnight on turquoise buttons: 5.9:1.
- ❌ Never white text on turquoise (3.2:1). ❌ Never `#02A0A0` as text in the light theme. ❌ No links on `bg-muted` in the light theme (4.2:1).

**Dark mode:** dark is the default. Light follows `prefers-color-scheme: light`. No toggle in v1. Every token has both values, and both must pass the checks above.

## Typography
**SUSE** (sans) for headings and body · **JetBrains Mono** for code, commands and **every file name** (`AGENTS.md`, `docs/specs/`), whether in prose, cards or tabs.
This pairing was dealt by the taste skill for a developer-tool page. Never add a third family.
- Load with `next/font/google`: it downloads the fonts at build time and serves them from the site, with no runtime Google request. TODO: verify SUSE is in `next/font/google`; fallback is `@fontsource-variable/suse`.
- Weights: headings 500 · body 400 · buttons, labels, `<strong>` 500 · mono 400. Nothing at 600 or above; size and tight tracking make the headlines.
- Tracking: −3% on headings from 40px, −4% at hero size.
- Sizes (desktop / mobile, px): h1 64/38 · h2 44/30 · h3 24/20 · lead 20/18 · body 17/16, line-height 1.6 · small 14 · labels 13. Nothing under 13px.
- Prose ≤ ~65 characters a line.
- File-name chip: mono, `bg-muted`, `fg`, `rounded-sm`, `px-1.5`. It is not turquoise: the accent is for actions only.

## Spacing & layout
- Content max width **1100px** (`--container-content` → `max-w-content`). Prose inside it `max-w-prose`.
- Generous spacing: sections `py-20` (mobile) / `py-32` (desktop), gaps of `gap-8` or more between cards. Page gutter `px-6`.
- Single column on mobile. Grids from `md` (768) up. Tailwind default breakpoints.
- Header: slim and sticky. It holds the name, GitHub link and Install button.
- Radius: `rounded-lg` for cards, buttons and code blocks; `rounded-sm` for chips. No shadows; borders separate things.

## Components
Shared UI lives in `src/components/ui/`: **Button**, **CodeBlock** (with copy), **Tabs**, **Badge**, **Card**. Page sections live in `src/components/sections/`, one file each.
Missing a component? Add it to `ui/` first; don't hand-roll it inside a section.
- **Button:** `primary` (accent fill) and `secondary` (border, `fg` text). One primary button per section.
- **CodeBlock:** mono on `code-bg`, scrolls horizontally (never wraps a command), copy button top-right. "Copied" shows for 2s via `aria-live="polite"`. Without JS the text stays selectable.
- **Tabs:** WAI-ARIA tabs pattern (arrow keys, `aria-selected`). The active tab has an accent underline. Never rotate tabs on a timer.
- **Badge:** neutral by default (`bg-muted`, `fg-muted`). Use the accent only for one "current" state.
- **Card:** `bg-subtle`, `border`. When the card is a link, its border turns `accent` on hover/focus.

## Motion
Restrained (use the `emilkowalski-motion` skill when polishing): hover/press only, 150–200ms ease-out, nothing on scroll, no entrance animations. All of it off under `prefers-reduced-motion`.

## States
- **No JS:** all content and links work. Only copy, tabs and the file picker need JS. Tabs then show all panels stacked.
- **Picker, empty selection:** say what to pick ("Choose a project type and phase"), never a blank area.

## Accessibility
WCAG 2.1 AA minimum · visible 2px `accent` focus ring with offset · touch targets ≥ 44px · `aria-label` on icon-only links · one `<h1>` · landmarks · colour is never the only signal.

## Do / Don't
- ✅ File names exactly as in the kit, in mono.
- ✅ Real template text pulled from the kit (never retyped).
- ❌ Raw hex or arbitrary Tailwind values (`text-[#02A0A0]`, `p-[13px]`).
- ❌ A second accent colour, gradients, glows, illustrations, carousels, scroll effects.
- ❌ Hype words and made-up numbers.
