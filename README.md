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
| `pnpm test` | Unit tests for the content parser, incl. drift cases (Vitest) |
| `pnpm typecheck` / `pnpm lint` | `tsc` (after content + route types) / ESLint |

## Docs
[Agent rules](AGENTS.md) · [Design](DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Glossary](docs/GLOSSARY.md) · [Specs](docs/specs/) · [Decisions](docs/decisions/)
