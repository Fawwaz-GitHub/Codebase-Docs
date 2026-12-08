---
name: codebase-docs-kit website
tokens_source: src/styles/global.css   # Tailwind v4 @theme tokens (TODO: confirm path when scaffolded)
---

# DESIGN.md
Real token values live in `src/styles/global.css` (Tailwind `@theme`). This file explains how to use them.
If this file and the code disagree, the code wins. Then fix this file.

## Brand palette
| Name | Hex | Role |
|---|---|---|
| Midnight Edition | `#071317` | Dark page background, text on light theme, text on turquoise/orange fills |
| Traditional Turquoise | `#02A0A0` | `primary`: CTAs, links, focus ring |
| Pastel Orange | `#FFBD65` | `accent`: highlights, "new"/badge, one emphasised word in a headline |

The site is **dark-first**: Midnight background, turquoise actions, orange highlights. The palette was made for a dark background, and it suits a code-heavy developer site. A light theme exists for `prefers-color-scheme: light`.

## Principles
1. **Plain and technical.** It's a site for developers about Markdown files: clean type, lots of whitespace, code shown as code. No stock illustrations or 3D blobs.
2. **Show, don't claim.** Prefer a real snippet (a filled-in `AGENTS.md`, the install commands, a file tree) over adjectives.
3. **Install is always one click away.** The copy-install block and GitHub link appear in the hero and again at the end of the page.
4. **Fast first.** No layout shift, no heavy animation, no JS-only content.
5. **One primary action per section.**

## Colour (semantic tokens only, never raw hex)
| Token | Use | Dark (default) | Light |
|---|---|---|---|
| `bg` | Page | `#071317` | `#FFFFFF` |
| `bg-subtle` | Alternating sections, cards, code blocks | `#0D2024` | `#F3F8F8` |
| `bg-muted` | Hover, inline code | `#14292E` | `#E6EFEF` |
| `fg` | Headings, body | `#E8F1F2` | `#071317` |
| `fg-muted` | Secondary text | `#9BB0B3` | `#4A5D60` |
| `border` | Dividers, card outlines (decorative only) | `#2A4146` | `#C9D6D8` |
| `primary` | Button/badge **fill**, focus ring | `#02A0A0` | `#02A0A0` |
| `primary-fg` | Text on a `primary` fill | `#071317` | `#071317` |
| `primary-text` | Links and turquoise **text** | `#02A0A0` | `#027D7D` |
| `accent` | Highlight fill, badges | `#FFBD65` | `#FFBD65` |
| `accent-fg` | Text on an `accent` fill | `#071317` | `#071317` |
| `accent-text` | Orange **text** (highlighted word, file names in prose) | `#FFBD65` | `#8A5000` |
| `code-bg` / `code-fg` | Terminal snippets (dark in both themes) | `#0D2024` / `#E8F1F2` | `#071317` / `#E8F1F2` |

Only the three brand hexes come from the maintainer. The neutrals, `#027D7D` and `#8A5000` are tints and shades I derived for contrast. Change them in the token file if you want them to look different, but re-check contrast when you do.

**Contrast (checked, WCAG 2.1):**
- Dark theme: `fg` 16.4:1 · `fg-muted` 8.3:1 · turquoise text 5.9:1 · orange text 11.4:1 on `bg`. Turquoise text drops to 4.7:1 on `bg-muted`: fine, but don't go darker.
- Light theme: `primary-text` 5.0:1 on `bg` and 4.6:1 on `bg-subtle`. **Don't put links on `bg-muted` (4.2:1).** `accent-text` 6.5:1.
- Buttons: Midnight on turquoise 5.9:1, Midnight on orange 11.4:1.
- ❌ Never white text on turquoise (3.2:1), never orange text on a light background (1.7:1), never raw `#02A0A0` as text in the light theme.

Status colours: no separate success/warning/danger in v1. For do/don't comparisons, use turquoise ✅ and orange ❌ with the icon and word, so colour is never the only signal.

## Typography
**SUSE** for headings and body · **JetBrains Mono** for code, commands and file names (`AGENTS.md` is always set in mono).
This is the pairing the taste skill (`design-taste-frontend`) dealt for a software/developer-tool page: "infrastructure, security and developer platforms: firm, slightly technical". Don't add a third family. Never use Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Space Grotesk, Plus Jakarta Sans or the system font stack.

- **Loading:** self-host both (e.g. the `@fontsource-variable/suse` and `@fontsource-variable/jetbrains-mono` packages; TODO: verify package names when scaffolding), `font-display: swap`, at most four font files. The same faces are on Google Fonts (`SUSE:wght@400..700`, `JetBrains Mono:wght@400..500`), but `AGENTS.md` bans runtime third-party CDNs.
- **Weights:** headings 500 · body 400 · buttons, labels and `<strong>` 500 · mono 400 (500 for emphasis). Never 600+ in UI; size and tight tracking carry the headlines, not boldness. No light weights.
- **Tracking:** −3% on headings from 40px, −4% at hero size; body untouched.
- **Sizes (desktop / mobile, px):** h1 72/38 · h2 48/30 · h3 28/24 · lead and card titles 20/18 · body 16, line-height 26 · small 14 · labels 13 (sentence case). Nothing under 13px. Each level ≥ 1.3× the next from 1024px up.
- **Line length:** at most ~62 characters for prose.

## Spacing & shape
Tailwind's 4px scale. Sections `py-16` (mobile) / `py-24` (desktop). Radius: `rounded-lg` for cards, buttons and code blocks. Shadows: none, or one subtle shadow on cards only.

## Layout
Single column on mobile. Content max width `max-w-6xl`, prose `max-w-prose`. Breakpoints: Tailwind defaults (`sm` 640, `md` 768, `lg` 1024). Sticky slim header: logo/name, GitHub link, Install button.

## Components
Use `src/components/`: Header, Footer, Button/LinkButton, CodeBlock (with copy button), FileTree, Card, Section, Callout.
Missing one? Add it there first; don't hand-roll it in a page.

## States
- **Copy button:** shows "Copied" for ~2s and announces it to screen readers (`aria-live="polite"`). If the clipboard API fails, the text stays selectable.
- **No JS:** every piece of content and every link works without JavaScript; only the copy button degrades.

## Accessibility
WCAG 2.1 AA: contrast ≥ 4.5:1 (body) and 3:1 (large text, UI) in both themes · visible focus ring using `primary` · touch targets ≥ 44px · `aria-label` on icon-only links (GitHub icon) · respect `prefers-reduced-motion`.

## Do / Don't
- ✅ Orange is a spice: at most one orange highlight per screen. Turquoise carries the actions.
- ✅ Real file names in mono (`PROJECT.md`, `AGENTS.md`) exactly as they appear in the kit.
- ✅ Short sentences. Name the problem ("agents guess, confidently") before the solution.
- ❌ Raw hex or arbitrary Tailwind values.
- ❌ Hype words ("revolutionary", "10x") and made-up stats.
- ❌ Carousels, autoplay video, scroll-jacking.
