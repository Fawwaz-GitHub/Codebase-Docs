# AGENTS.md

Rules for AI coding agents (and humans) working on this repo. This file is the source of truth; `CLAUDE.md` points here.

## Start here
1. Read `PROJECT.md` for goals, **non-goals** and priorities. Don't build anything listed as a non-goal: no backend, accounts, sign-up forms, pricing page, copied guide/templates, or invented social proof.
2. Use the terms in `docs/GLOSSARY.md` in copy and code (e.g. "the kit", "skill", "plugin", "set up / audit / phase upgrade").
3. For anything bigger than a bug fix or copy tweak, work from `docs/specs/NNN-name/`. If there's no spec, write `spec.md` from `docs/specs/_template.md` and ask for approval before coding.
4. Check `docs/decisions/` before changing the stack or hosting. Propose a new ADR rather than "improving" an accepted one.

## The one rule that matters most
**The site describes a product that lives in another repo.** Every command, file name, version number, feature and example name on the site must match [codebase-docs-kit](https://github.com/Fawwaz-GitHub/codebase-docs-kit) exactly. Copy them from the kit repo's `README.md`, `PROJECT.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`. Never paraphrase a command or write it from memory. If you can't check a fact, leave a visible `TODO: verify` and say so in the PR.

## Project map (planned; update when scaffolded)
- `src/pages/`: routes (`index.astro` = landing page)
- `src/layouts/`: page shell (head/meta, header, footer)
- `src/components/`: shared UI (see `DESIGN.md`); interactive bits are small islands
- `src/content/`: page copy and facts pulled from the kit (install commands, file list, examples) in one place, so a kit change is a one-file edit
- `src/styles/global.css`: Tailwind v4 `@theme` tokens (the only place colour values live)
- `public/`: static assets (favicon, OG image)
- `docs/`: architecture, glossary, decisions, specs

## Commands (TODO: verify against `package.json` once scaffolded)
- Install: `pnpm install` · Dev: `pnpm dev` (http://localhost:4321)
- Typecheck: `pnpm check` · Lint/format: `pnpm lint` (TODO: choose tool)
- Build: `pnpm build` · Preview build: `pnpm preview`
- Tests: none yet. TODO: add a link check and Playwright smoke test before launch.

## Conventions
- TypeScript strict. Astro components by default; ship client JS only where needed (`client:visible`), and never a whole UI framework for one widget.
- Styling: Tailwind with the semantic tokens from `DESIGN.md`. No raw hex, no arbitrary values (`bg-[#123456]`, `p-[13px]`).
- Facts about the kit (commands, version, file list, example names) live once in `src/content/`, never hard-coded in several components.
- External links to the kit point at the repo on GitHub (`https://github.com/Fawwaz-GitHub/codebase-docs-kit/...`), using `blob/main` paths that exist.
- Every page has a unique `<title>`, meta description and Open Graph image.
- Semantic HTML first: one `<h1>` per page, landmarks, real `<button>`/`<a>`.

## Guardrails: never
- Invent testimonials, quotes, user/star/download counts, company logos or "as used by" claims.
- Copy the guide, templates or skill text into this repo (link to them instead). Short quotes of one or two lines are fine.
- Add a backend, database, form handler, auth, cookies or third-party tracking script.
- Use real client or personal data in screenshots, examples or copy. Use only the kit's fictional examples.
- Commit `.env*` files or secrets.
- Add a dependency without justifying it in the PR.
- Add a font, image or script from a third-party CDN at runtime; self-host assets.

## Stop and ask a human when
- A spec is ambiguous or conflicts with `PROJECT.md`, or a TODO in `PROJECT.md` / `DESIGN.md` blocks the work (colours, domain, analytics).
- The kit repo and the site disagree and it's unclear which is right.
- A change would add a page, a dependency over ~50 kB, or anything near a non-goal.

## Definition of done
1. `pnpm check && pnpm lint && pnpm build` pass.
2. Every kit fact touched was checked against the kit repo; install commands copied verbatim.
3. Page checked at 360px and desktop widths, with keyboard only, and in dark mode if `DESIGN.md` supports it.
4. No broken links (TODO: add a link-check script).
5. Vercel preview deploy builds. User-facing change → `CHANGELOG.md` "Unreleased" (once it exists).

## Commits & PRs
- Small PRs, one spec task or fix each. Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`, `content:`).
- PR description: what & why, linked spec, how tested, screenshots for any visual change.

## More context
UI: `DESIGN.md` · Architecture: `docs/ARCHITECTURE.md` · Terms: `docs/GLOSSARY.md` · Decisions: `docs/decisions/`
