# Architecture

A static site built by Next.js (`output: 'export'`). There is no server, database or API at runtime. Kit content is read from a git submodule at build time.

```mermaid
flowchart LR
  K[(kit/ submodule<br/>pinned tag)] -->|pnpm content| L[src/content loader<br/>zod + mdast]
  L -->|kit.json| P[src/app/page.tsx]
  P --> S[sections/*]
  S --> UI[ui/*]
  P -->|next build| O[out/ static files]
  O --> V[Vercel]
  V --> B[Visitor's browser]
  B -->|links out| GH[GitHub: codebase-docs-kit]
```

## Components
- **`kit/`**: the codebase-docs-kit repo as a git submodule, pinned to a release tag (ADR-0001). Read-only.
- **Content loader (`src/content/`)**: parses `kit/skills/codebase-docs/templates/*.md` (template gallery) `kit/skills/codebase-docs/references/selection.md` (file picker) and the five-layers table in `kit/guide/AI_ERA_CODEBASE_DOCS_GUIDE.md` (spec 006) with a Markdown AST parser, validates the result with zod, and exports typed data. `scripts/build-content.ts` writes it to `src/content/generated/kit.json` and exits non-zero on any mismatch. `KIT_DIR=/path/to/checkout` previews an unreleased kit instead of `kit/` (local only, never in CI or on Vercel). The file picker's rules (spec 007) live in `src/content/picker.ts`. The template gallery (spec 008) reads the kit README's "Filled examples by template" table too; `src/content/gallery.ts` shapes its entries. The same script copies every template and filled example byte for byte to `public/kit-files/` (Download .md; git-ignored build output) and prebuilds each example's views to `public/kit-files/views/<template>.json`, which the page fetches when its example switch is turned on. HTML for the rendered and highlighted views comes from string renderers in `src/content/html/` that escape all text. "How it works" (spec 009) reads the README's Examples table (job, prompt, files written: `parse-runs.ts`) and `SKILL.md` (its jobs, headings and text); `src/content/how-it-works.ts` holds the site's step and principle wording, each tied to the `SKILL.md` heading or phrase it rests on, and the excerpt rule, and fails the build if a source is gone. Install (spec 010) reads the README's install sections (`parse-install.ts`: the download steps and their code blocks, the plugin commands, "Claude app", "Not using Claude?" and "Your first 5 minutes"; null while the kit has no download option). When it isn't null, `pnpm content` asks the GitHub API for the `codebase-docs.skill` asset of the release tagged `v<plugin.json version>` (`src/content/kit/release.ts`, using `GITHUB_TOKEN` when set) and fails the build if the release, the asset or the request is missing; never "latest", never a fallback. `KIT_SKILL_RELEASE=/path/to/release.json` stands in for that lookup while previewing with `KIT_DIR` (local only; refused when `CI` or `VERCEL` is set). Every tool (spec 011) reads the file guide's tool-specific files (`fileGuide.pointers`); `src/content/tools.ts` holds the tool claims with a source URL each. The FAQ (spec 012) is our own copy in `src/content/faq.ts`: each answer cites kit files and headings, checked against `docs` (the loader's list of the kit's prose docs with their headings, `KIT_DOCS` in `load.ts`), and the same entries build the FAQPage JSON-LD. The close and footer (spec 013) build every kit link from the loader at the pinned commit (`docs`, and `folders`: the templates and examples trees, which must exist); the site's own facts (its repo, the maker, the close's copy) live in `src/content/site.ts`. The footer shows the pinned version (plugin.json), never the latest release: `pnpm content` looks up that version's release page and the latest release (`checkKitRelease` in `release.ts`) and only warns, when a newer release exists (bump the submodule) or a lookup fails (the version then shows without a link).
- **Launch files (spec 014)**: `layout.tsx` sets the metadata (the title is ours, the description is `plugin.json`'s, every URL absolute from `SITE_URL` via `src/content/site-url.ts`). Static routes write `out/og.png` (the share card, drawn with `next/og` by `src/og/share-image.tsx` from the hero's h1 and `heroTree`, with committed OFL fonts in `src/og/fonts/`), `out/llms.txt` (`src/content/llms.ts`, every line from `kitContent`: `plugin.json`'s description, the README's first paragraph (`readmeIntro`), the guide, each template placed by `selection.md` (`placedTemplates`) and each `examples/` folder (`folders.examplesList`)), `out/sitemap.xml` and `out/robots.txt`. `src/components/Analytics.tsx` (ADR-0003) loads Vercel Web Analytics from the site's own domain in production only; events are wired through `data-track` attributes (`src/content/analytics.ts`) and off (`EVENTS_ON`) until the plan records them.
- **Demo media (`public/demo/`, spec 005)**: the maintainer's real before/after outputs (`before.png`, `after.png`, `*-snippets.md`), with the annotations and transcripts link typed in `src/content/before-after.ts`. `src/content/demo.ts` reads them at build time (PNG sizes from the header, snippets parsed with the same mdast parser) and checks them: each annotation's `file` must be a path the kit places. This is site media, not kit content, so ADR-0001 is unchanged. Missing files show labelled placeholders; `DEMO_REQUIRED=1` (production only) fails the build while any remain.
- **Page (`src/app/page.tsx`)**: a Server Component. It imports the generated data and composes the sections in order, passing each one its data as props.
- **Sections (`src/components/sections/`)**: one file per section. Server Components, except where a section embeds an interactive leaf.
- **UI (`src/components/ui/`)**: Button, CodeBlock, Tabs, Badge, Card, Snippets (mdast → React, raw HTML shown as text). They are thin wrappers over the taste skill's markup and classes. CodeBlock's copy button and Tabs are client components.
- **Design system (`public/assets/`)**: the taste skill's `system.css`, motion layer, UI fragments, icons and the dealt effect/moments, loaded as plain files. The brand `:root` block (from `start.mjs brand`) sits in `layout.tsx`. Tailwind's theme maps onto those tokens.

## Boundaries
- Only `src/content/` and `scripts/` touch the filesystem. Sections and UI get data via props.
- Nothing in this repo edits or duplicates kit content; `kit/` and `src/content/generated/` are never hand-edited.
- No runtime network calls except Google Fonts (taste skill's loading rule) and, in production on Vercel, the same-origin Web Analytics script (ADR-0003).

## Key flow: build
1. `git submodule update --init` checks out `kit/` at the pinned tag.
2. `pnpm build` runs `pnpm content` (prebuild): it parses, validates and writes `kit.json`, or **fails the build**.
3. `next build` renders `/` to static HTML in `out/`; client components hydrate (copy, tabs, picker); the taste motion layer runs from `public/assets`.
4. The taste gate checks `out/index.html` (`--root out`).

## Key flow: visitor → install
1. Visitor lands on `/`. The hero explains the problem and the kit in one screen.
2. They try the file picker or browse the templates.
3. They copy the install commands, or go to the GitHub repo.

## Async work
None at runtime. Kit updates arrive only as submodule bump PRs (later possibly opened by Dependabot).

## Environments
local (`pnpm dev`) → Vercel preview per PR → production (TODO: domain). Set `DEMO_REQUIRED=1` on the production environment only (spec 005). Set `SITE_URL` (the canonical origin, e.g. `https://docs.example.com`) on production: a production build fails without it; previews use their own `VERCEL_URL` and are `noindex` (spec 014). Enable Web Analytics in the Vercel project (ADR-0003).
