---
name: codebase-docs-kit website
tokens_source: src/styles/global.css   # Tailwind v4 @theme tokens (TODO: confirm path when scaffolded)
---

# DESIGN.md
Real token values live in `src/styles/global.css` (Tailwind `@theme`). This file explains how to use them.
If this file and the code disagree, the code wins. Then fix this file.

> **TODO: brand colours.** The maintainer is providing the palette. Until then, build with a neutral palette and one placeholder accent as `primary`, and change values only in the token file.

## Principles
1. **Plain and technical.** It's a site for developers about Markdown files: clean type, lots of whitespace, code shown as code. No stock illustrations or 3D blobs.
2. **Show, don't claim.** Prefer a real snippet (a filled-in `AGENTS.md`, the install commands, a file tree) over adjectives.
3. **Install is always one click away.** The copy-install block and GitHub link appear in the hero and again at the end of the page.
4. **Fast first.** No layout shift, no heavy animation, no JS-only content.
5. **One primary action per section.**

## Colour (semantic tokens only, never raw hex)
| Token | Use |
|---|---|
| `primary` / `primary-fg` | Primary CTA (Install / Get started), links, focus ring |
| `accent` | TODO: optional second brand colour for highlights, or remove |
| `bg` / `bg-subtle` / `bg-muted` | Page, alternating sections, cards / hover |
| `fg` / `fg-muted` | Headings and body, secondary text |
| `border` | Dividers, cards, code blocks |
| `code-bg` / `code-fg` | Code blocks and terminal snippets |
| `success` / `warning` / `danger` | Only for "do / don't" or good/bad doc comparisons |

Values: TODO, waiting for the brand palette.
Dark mode: TODO: confirm. Proposed: supported, following `prefers-color-scheme`. Each token gets a light and dark value in the token file, and both must pass contrast.

## Typography
TODO: confirm fonts. Proposed: a self-hosted sans for text and a monospace for code and file names (`AGENTS.md` is always set in mono). Body 16–18px, line length ≤ 70ch. Weights 400 and 600 (700 for the hero only).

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
- ✅ Real file names in mono (`PROJECT.md`, `AGENTS.md`) exactly as they appear in the kit.
- ✅ Short sentences. Name the problem ("agents guess, confidently") before the solution.
- ❌ Raw hex or arbitrary Tailwind values.
- ❌ Hype words ("revolutionary", "10x") and made-up stats.
- ❌ Carousels, autoplay video, scroll-jacking.
