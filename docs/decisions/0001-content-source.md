# ADR-0001: Kit content comes from a git submodule pinned to a release tag, parsed at build time

- **Status:** Proposed (TODO: maintainer to accept)
- **Date:** 2026-12-08
- **Deciders:** Fawwaz (maintainer)

## Context
The site shows a **template gallery** and a **file picker** (which files a project needs for its type and phase). Both come from the kit repo ([codebase-docs-kit](https://github.com/Fawwaz-GitHub/codebase-docs-kit)):
- `skills/codebase-docs/templates/*.md`: the 10 templates.
- `skills/codebase-docs/references/selection.md`: phase and file tables.

PROJECT.md's top priority is *accuracy: the site matches the kit*. If the site kept its own edited copies, they would drift silently. We need one source, a pinned and reviewable version, and a build that fails loudly when the kit's format changes.

## Options considered
1. **Git submodule at `kit/`, pinned to a release tag** (start: `v0.1.0`).
   ✅ Exact files at an exact commit · bumps are a one-line diff in a PR · builds work offline once checked out · Vercel clones public submodules automatically.
   ⚠️ Contributors must run `git submodule update --init` (or clone with `--recurse-submodules`).
2. **Download a tagged tarball from GitHub at build time** (version in `package.json` or a config file).
   ✅ No submodule commands. ⚠️ Every build needs the network · GitHub rate limits in CI · the pinned version isn't visible in git as code.
3. **Publish the kit as an npm package.** ✅ Normal dependency updates. ⚠️ Adds build and publish tooling to the kit, which its PROJECT.md rules out.
4. **Copy files in (manually or with git subtree).** ❌ Creates exactly the editable copies we want to avoid.

## Decision
Option 1.
- The submodule lives at `kit/` (repo root), pinned to the `v0.1.0` tag. Only the maintainer bumps it, in its own PR.
- A typed loader in `src/content/` (zod schemas + a Markdown AST parser with GFM tables, not regex) reads:
  - `kit/skills/codebase-docs/templates/*.md` → template gallery data
  - `kit/skills/codebase-docs/references/selection.md` → file picker data
- `pnpm content` writes the result to `src/content/generated/kit.json` (git-ignored). It runs before `dev` and `build`. If any file is missing or doesn't match the expected shape, it exits non-zero with the file and what was expected, so **the build fails on drift**.
- The kit version shown on the site comes from `kit/.claude-plugin/plugin.json`, not typed by hand.

Note: the original request said `skill/codebase-docs/`. The kit's real folder is `skills/` (plural), and the loader uses the real path.

## Consequences
- ✅ No content is edited in this repo; a kit change reaches the site only through a reviewed submodule bump.
- ✅ Format changes in the kit (renamed columns, a new phase, a removed template) break the build, not the page.
- ⚠️ The parser assumes `selection.md`'s current table layout. When the kit changes that layout on purpose, the bump PR updates the parser and the schema together.
- ⚠️ A submodule not checked out gives a clear error that names the fix (`git submodule update --init`).
- Later: Dependabot (`gitsubmodule`) can open bump PRs when the kit tags a release.
