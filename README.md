# codebase-docs-kit website

The marketing site for [codebase-docs-kit](https://github.com/Fawwaz-GitHub/codebase-docs-kit). **What & why:** see [PROJECT.md](PROJECT.md).

> Status: docs only, not scaffolded yet. The commands below are planned (see [ADR-0001](docs/decisions/0001-stack-and-hosting.md)). TODO: verify after scaffolding.

## Stack
Astro · TypeScript (strict) · Tailwind CSS v4 · static output · Vercel hosting

## Prerequisites
Node.js 22+ (TODO: pin in `.nvmrc`) · pnpm

## Quickstart
```bash
pnpm install
pnpm dev          # → http://localhost:4321
```

## Scripts
| Command | What it does |
|---|---|
| `pnpm dev` | Run locally with hot reload |
| `pnpm build` | Build the static site into `dist/` |
| `pnpm preview` | Serve the built `dist/` locally |
| `pnpm check` | Type-check `.astro` and `.ts` files (`astro check`) |
| `pnpm lint` | Lint and format check. TODO: pick the tool when scaffolding |

## Docs
[Agent rules](AGENTS.md) · [Design](DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Glossary](docs/GLOSSARY.md) · [Specs](docs/specs/) · [Decisions](docs/decisions/)
