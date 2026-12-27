# AGENTS.md

Rules for AI coding agents (and humans) working on this repo. This file is the source of truth; `CLAUDE.md` points here.

## Start here
1. Read `PROJECT.md` for goals, **non-goals** and priorities. Don't build anything listed as a non-goal: no backend, accounts, sign-up forms, pricing page, hand-edited copies of kit content, or invented social proof.
2. Use the terms in `docs/GLOSSARY.md` in copy and code (e.g. "the kit", "skill", "plugin", "template gallery", "file picker").
3. For anything bigger than a bug fix or copy tweak, work from `docs/specs/NNN-name/`. If there's no spec, write `spec.md` from `docs/specs/_template.md` and ask for approval before coding.
4. Check `docs/decisions/` before changing the stack (ADR-0002) or the content pipeline (ADR-0001). Propose a new ADR rather than "improving" an accepted one.

## The one rule that matters most
**The site describes a product that lives in another repo, and it's checked out at `kit/` (git submodule).**
- Templates and picker data are **read from `kit/` at build time** by `src/content/`. Never copy, retype or "fix" kit text in this repo. If the kit is wrong, the fix goes to the kit repo.
- Never edit files inside `kit/` or `public/assets/` (the taste skill's files). Never bump the submodule unless the task says so.
- Prose facts (install commands, file names, version) must match the kit exactly. Read them from `kit/` where possible. Otherwise copy them verbatim from `kit/README.md` and leave a `TODO: verify` if you can't check them.

## Project map
- `kit/`: codebase-docs-kit submodule (read-only)
- `src/app/`: `layout.tsx` (Google Fonts links, the brand `:root` block, taste assets, metadata), `page.tsx` (composes sections), `globals.css` (Tailwind mapped onto the taste `--p-*` tokens)
- `src/components/sections/`: one file per page section
- `src/components/ui/`: Button, CodeBlock, Tabs, Badge, Card, ThemeToggle: thin wrappers over the taste skill's markup and classes (see `DESIGN.md`)
- `public/assets/`: the taste skill's assets (`system.css`, motion, ui, layout, icons), copied in as plain files. Don't edit them to pass a check
- `src/content/`: typed loader + zod schemas for kit content; `generated/kit.json` is build output (git-ignored, never edit)
- `scripts/`: build-time scripts (`build-content.ts`)
- `src/content/kit/`: `schema.ts` (zod), `parse-selection.ts`, `parse-template.ts`, `load.ts`, `parse.test.ts`
- `docs/`: architecture, glossary, decisions, specs

## Commands
- First clone: `git submodule update --init` · Install: `pnpm install`
- Dev: `pnpm dev` (http://localhost:3000; runs `pnpm content` first)
- Kit content only: `pnpm content` (fails on drift)
- Typecheck: `pnpm typecheck` (content + `next typegen` + `tsc`) · Lint: `pnpm lint` (ESLint)
- Test all: `pnpm test` · One file: `pnpm test src/content/kit/parse.test.ts` (Vitest)
- Build: `pnpm build` (static export to `out/`) · Preview the build: `pnpm preview` (serves `out/` on http://localhost:3000)
- Lighthouse (local): `pnpm lighthouse` after `pnpm build` (mobile, 3 runs, median; fails under 90 Performance or 95 elsewhere) · `pnpm lighthouse --desktop --runs 1`

## Conventions
- TypeScript strict. No `any` without a comment saying why.
- Server Components by default. `"use client"` only on leaf components that need it (copy button, Tabs, file picker).
- Static export only (the taste skill says the same for Next.js: `output: 'export'`, checked on `out/`): no route handlers with dynamic data, middleware, ISR, cookies or `headers()`.
- Sections get their data as props from `page.tsx`, which reads `src/content/`. Sections never read the filesystem.
- **Design: follow the taste skill (`design-taste-frontend`) and the deal recorded in `DESIGN.md`. Don't override it.** Use its classes and `--p-*` tokens. Tailwind only maps to those tokens; no raw hex, no arbitrary values.
- File names in UI are always rendered with the mono file-name style from `DESIGN.md`.
- Semantic HTML first: one `<h1>`, landmarks, real `<button>`/`<a>`.

## Guardrails: never
- Edit anything in `kit/` or `src/content/generated/`.
- Hard-code template text or picker rows in components; a loader change belongs in `src/content/`.
- Swallow a parse error, or fall back to stale or empty content. The build must fail.
- Invent testimonials, user/star/download counts or "used by" logos.
- Add a backend, form handler, auth, cookies or a third-party tracking script. (The Google Fonts `<link>` printed by the taste skill is the one allowed third-party request. The one analytics allowed is ADR-0003's: cookieless Vercel Web Analytics from the site's own domain, events only through `data-track` and `src/content/analytics.ts`.)
- Use real client or personal data in copy or screenshots; use the kit's fictional examples only.
- Commit `.env*` files or secrets. Add a dependency without justifying it in the PR.

## Stop and ask a human when
- A spec is ambiguous or conflicts with `PROJECT.md`, or a `TODO:` in `PROJECT.md` / `DESIGN.md` blocks the work.
- The kit's format changed and the loader needs a new shape (a phase, column or template added or removed).
- A change adds a page, a client-side dependency over ~30 kB gzipped, or anything near a non-goal.

## Definition of done
1. `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.
2. No kit text was hand-copied; facts not loaded from `kit/` were checked against it.
3. The taste skill's gate passes on the built page: `node ~/.claude/skills/design-taste-frontend/scripts/gate.mjs out/index.html --root out` → `GATE: PASS` (or `OPEN` with reasoned waivers). Arm it when the first section is built (taste SKILL.md, step 1).
4. Vercel preview deploy builds. User-facing change → `CHANGELOG.md` "Unreleased".

## Commits & PRs
- Small PRs, one spec task or fix each. Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`, `content:`). A submodule bump is its own PR: `chore(kit): bump to vX.Y.Z`.
- PR description: what & why, linked spec, how tested, screenshots for visual changes.

## More context
UI: `DESIGN.md` · Architecture: `docs/ARCHITECTURE.md` · Terms: `docs/GLOSSARY.md` · Decisions: `docs/decisions/`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
