# Architecture

A static site. No server, database or API at runtime.

```mermaid
flowchart LR
  Dev[Maintainer / agent] -->|push / PR| GH[GitHub: this repo]
  GH -->|build: astro build| V[Vercel: static hosting + PR previews]
  V --> U[Visitor's browser]
  U -->|links out| K[GitHub: codebase-docs-kit repo]
```

## Components
- **Pages (`src/pages/`)**: one Astro file per route. v1 is the landing page only (spec 001).
- **Layouts (`src/layouts/`)**: the HTML shell: meta tags, Open Graph, header, footer, theme.
- **Components (`src/components/`)**: shared UI from `DESIGN.md`. Only the copy button needs client JS.
- **Content (`src/content/`)**: the facts about the kit the site shows (install commands, list of templates, examples, current version), kept in one place.
- **Tokens (`src/styles/global.css`)**: colour, type and spacing tokens; the only place visual values live.

## Boundaries
- Pages compose components; components never hard-code kit facts. They read them from `src/content/`.
- Nothing calls an external service at runtime. Links to GitHub are plain `<a>` tags.
- The kit repo is **read-only upstream**: the site links to it and may later read from it at build time, but never copies its content in by hand.

## Key flow: visitor → install
1. Visitor lands on `/` from a shared link or search.
2. The hero explains the problem and the kit in one screen.
3. They copy the plugin install commands (or the git clone option) from a CodeBlock.
4. They go to the GitHub repo for the full guide, templates and examples.

## Async work
None.

## Environments
local (`pnpm dev`) → Vercel preview per PR → production (TODO: domain). Static output also works on GitHub Pages or Netlify (see ADR-0001).
