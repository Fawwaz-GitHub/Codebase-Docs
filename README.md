# codebase-docs-kit website

The marketing site for [codebase-docs-kit](https://github.com/Fawwaz-GitHub/codebase-docs-kit). **What & why:** see [PROJECT.md](PROJECT.md).

> Status: not scaffolded yet. The commands below are planned (see [ADR-0002](docs/decisions/0002-stack-and-hosting.md)). TODO: verify after scaffolding.

## Stack
Next.js (App Router, static export) · TypeScript (strict) · Tailwind CSS v4 · pnpm · kit content from a git submodule ([ADR-0001](docs/decisions/0001-content-source.md)) · Vercel

## Prerequisites
Node.js 22+ (TODO: pin in `.nvmrc`) · pnpm · git

## Quickstart
```bash
git clone --recurse-submodules https://github.com/Fawwaz-GitHub/Codebase-Docs.git
cd Codebase-Docs
pnpm install
pnpm dev          # → http://localhost:3000
```
Already cloned without submodules? Run `git submodule update --init`.

## Scripts
| Command | What it does |
|---|---|
| `pnpm dev` | Build kit content, then run locally |
| `pnpm content` | Parse kit templates and `selection.md` into `src/content/generated/kit.json`; fails on drift |
| `pnpm build` | Build kit content, then static-export the site into `out/` |
| `pnpm preview` | Serve `out/` locally |
| `pnpm test` | Unit tests (content parser) |
| `pnpm typecheck` / `pnpm lint` | Static checks |

## Docs
[Agent rules](AGENTS.md) · [Design](DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Glossary](docs/GLOSSARY.md) · [Specs](docs/specs/) · [Decisions](docs/decisions/)
