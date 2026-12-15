# PROJECT.md — codebase-docs-kit website

**One line:** A small, fast marketing site that explains what [codebase-docs-kit](https://github.com/Fawwaz-GitHub/codebase-docs-kit) is and gets developers to install it.

## Context
- **Type:** Open source marketing site for an open source project (this site and the kit are both MIT; see `LICENSE`)
- **Built by:** one maintainer (Fawwaz), working with AI coding agents
- **Stakeholders:** the maintainer decides scope, copy and design, and approves every change.
- **The product it sells:** the kit itself lives in its own repo. Its [PROJECT.md](https://github.com/Fawwaz-GitHub/codebase-docs-kit/blob/main/PROJECT.md) keeps the website out of that repo on purpose. This repo is where the site lives.

## The problem
The kit's GitHub README does the job for people who already landed on the repo, but it's a poor first impression for everyone else. There's no single link to share that explains in under a minute what the kit does, why AI agents need these docs, and how to install it. People who'd benefit don't know which Markdown files to write, and a repo page doesn't sell that problem.

## Who it's for
1. **Developers building with AI agents**: want to see quickly what the kit gives them and copy the install command.
2. **Freelancers doing client work**: want to know that it covers client projects and handover.
3. **Solo SaaS builders**: want to know it's lightweight and won't add process overhead.

(Same audiences as the kit's PROJECT.md. Keep them in step.)

## Goals
1. A visitor understands **what the kit is and why it matters within one screen** (hero + problem statement).
2. A visitor can **copy the install command in one click** and reach the GitHub repo from every page.
3. Every fact on the site (commands, file names, version, features) **matches the kit repo exactly**.
4. The site is **fast and accessible**: mobile Lighthouse Performance ≥ 90; desktop Performance and every other category ≥ 95; WCAG 2.1 AA (maintainer, 2026-12-15).

## Non-goals: do NOT build
- **Hand-edited copies of kit content.** The kit repo is the source of truth. The template gallery and file picker are rendered at build time from the kit (pinned submodule, [ADR-0001](docs/decisions/0001-content-source.md)), never copied or edited here. The full guide isn't rendered on the site in v1; link to it.
- Accounts, login, newsletter sign-up, comments, or any backend / database.
- A paid tier, pricing page or "pro" content (the kit has no paid tier).
- A blog in v1 (confirmed by the maintainer, 2026-12-15).
- Made-up social proof: no invented testimonials, user counts, star counts or company logos.
- Tracking cookies or third-party ad/analytics scripts. Cookieless, same-domain analytics is allowed ([ADR-0003](docs/decisions/0003-analytics.md): Vercel Web Analytics, page views now; the four click events once the Vercel plan records them).

## Constraints
- Solo maintainer: keep it small enough for one person to keep correct, with no build step or service that needs babysitting.
- Static output only, so it can be hosted for free. Stack and hosting: [ADR-0002](docs/decisions/0002-stack-and-hosting.md) (Next.js static export).
- Examples or screenshots use the kit's fictional examples only (fitzone-booking, sunrise-dental, taskboard-audit). No real client data.
- No fixed launch date: the site launches when the launch items are done (maintainer, 2026-12-15).
- Domain: the Vercel subdomain (`*.vercel.app`) for now, set as `SITE_URL`; switch `SITE_URL` when a domain is bought (maintainer, 2026-12-15).

## Priorities (when in doubt)
Accuracy (matches the kit) > Clarity > Speed/accessibility > Visual polish > More pages

## Success metrics
- Plugin installs and GitHub stars going up after launch, page views now, and clicks on Install, GitHub, template copy and the picker once events are on (ADR-0003; confirmed by the maintainer, 2026-12-15).
- No reported mismatch between the site and the kit repo.

## Status
Phase 1: scaffolded (Next.js static export, kit submodule at v0.2.0, content loader, shared UI). Header (spec 002), hero (spec 003) and the problem section #why (spec 004) and the before/after section (spec 005, placeholders until the real outputs are in `public/demo/`) and the five layers (spec 006) and every tool, #tools (spec 011; its four tool claims are `verified: false` in `src/content/tools.ts` until checked before launch) built, and the FAQ (spec 012; its nine answers are `verified: false` in `src/content/faq.ts`, four with a TODO, until checked before launch), and the close and footer (spec 013; the footer shows the pinned kit version and the build warns when the kit has released a newer one), and launch polish (spec 014: metadata, the share card, `sitemap.xml`, `robots.txt`, `/llms.txt`, page-view analytics; Lighthouse mobile 94 / 100 / 100 / 100 with every section mounted, 94 accepted by the maintainer); the picker, template gallery, how it works and install are on the page with kit v0.2.0 (specs 007–010), and the two dealt moments (spec 015: `iris-opens` on #why, the kit's own statement as `word-highlight` in #context; mobile Lighthouse 93 with them, accepted by the maintainer).
