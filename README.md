# codebase-docs-kit website

The marketing site for [codebase-docs-kit](https://github.com/Fawwaz-GitHub/codebase-docs-kit). **What & why:** see [PROJECT.md](PROJECT.md).

## Stack
Next.js (App Router, static export) · TypeScript (strict) · Tailwind CSS v4 · pnpm · kit content from a git submodule ([ADR-0001](docs/decisions/0001-content-source.md)) · Vercel

## Prerequisites
Node.js 22+ (`.nvmrc`) · pnpm 10 · git

## Quickstart
```bash
git clone --recurse-submodules https://github.com/Fawwaz-GitHub/Codebase-Docs.git
cd Codebase-Docs
pnpm install
pnpm dev          # → http://localhost:3000
```
Already cloned without submodules? Run `git submodule update --init`.

The design system is the taste skill; its files live in `public/assets/`. Its checks need the skill installed: see [DESIGN.md](DESIGN.md).

## Scripts
| Command | What it does |
|---|---|
| `pnpm dev` | Build kit content, then run locally |
| `pnpm content` | Parse kit templates and `selection.md` into `src/content/generated/kit.json`; fails on drift |
| `pnpm build` | Build kit content, then static-export the site into `out/` |
| `pnpm preview` | Serve `out/` locally (http://localhost:3000) |
| `pnpm test` | Unit tests: the content parser and its drift cases, the sections' data, metadata, `llms.txt` and analytics (Vitest) |
| `pnpm typecheck` / `pnpm lint` | `tsc` (after content + route types) / ESLint |
| `pnpm lighthouse` | Lighthouse on the built `out/` (mobile, 3 runs, median; fails under 90 Performance or 95 elsewhere, PROJECT.md goal #4). `--desktop --runs 1` for desktop. Reports in `.lighthouse/` |

## Environment variables
None are needed locally. On Vercel:

| Variable | Where | What it does |
|---|---|---|
| `SITE_URL` | Production | The canonical origin (e.g. `https://docs.example.com`) for the canonical link, `og:url`, `og:image`, `sitemap.xml` and `robots.txt`. **A production build fails without it.** Until a domain is bought, set it to the project's production `https://<project>.vercel.app` address. Previews use their own `VERCEL_URL` and are `noindex`. |
| `DEMO_REQUIRED=1` | Production | Fails the build while the before/after section still shows placeholders (spec 005). |
| `GITHUB_TOKEN` | Optional | Used by `pnpm content` for the star count and release lookups, to avoid GitHub's anonymous rate limit. |

Web Analytics: enable it in the Vercel project. The site loads it from its own domain, in production only, with no cookies ([ADR-0003](docs/decisions/0003-analytics.md)). Page views only for now; the click events turn on with `EVENTS_ON` in `src/content/analytics.ts` once the plan records them.

## What the build writes
Besides `out/index.html`: `og.png` (the share card), `llms.txt` (the kit summarised for AI agents, with links to its guide, templates and examples at the pinned commit), `sitemap.xml`, `robots.txt`, `icon.svg` and `favicon.ico`. Everything about the kit in them is read from `kit/` at build time.

## Docs
[Changelog](CHANGELOG.md) · [Agent rules](AGENTS.md) · [Design](DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Glossary](docs/GLOSSARY.md) · [Specs](docs/specs/) · [Decisions](docs/decisions/)
