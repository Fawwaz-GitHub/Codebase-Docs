# ADR-0001: Astro + Tailwind CSS, static output, hosted on Vercel

- **Status:** Proposed (TODO: maintainer to accept or change)
- **Date:** 2026-12-08
- **Deciders:** Fawwaz (maintainer)

## Context
The site is a few mostly static pages: a landing page, maybe a "how it works" page and a page per example. It has no backend (see PROJECT.md non-goals). It should be fast, accessible and cheap to host, and easy for a solo maintainer and AI agents to change. Most of its content is Markdown-shaped, and later we may want to render parts of the kit repo at build time.

## Options considered
1. **Astro + Tailwind CSS**: static HTML by default with zero client JS, first-class Markdown/MDX, and islands for the few interactive bits (copy button) / one more framework to learn if you only know React.
2. **Next.js (static export) + Tailwind CSS**: familiar, large ecosystem / ships a React runtime the site doesn't need, more config for a pure static site.
3. **Plain HTML + CSS**: nothing to build or upgrade / no components or layouts, so repeated markup drifts and Markdown rendering has to be done by hand.

## Decision
Astro (latest stable) with Tailwind CSS v4, TypeScript strict, pnpm, static output. Host on Vercel (free tier, preview deploy per PR). GitHub Pages or Netlify are acceptable fallbacks because the output is plain static files.

## Consequences
- ✅ Fast by default; good Lighthouse scores without extra work.
- ✅ Markdown/MDX content, which keeps the door open to rendering kit files at build time.
- ✅ Hosting is swappable; nothing is tied to one vendor.
- ⚠️ Interactive pieces need care: keep them as small islands (`client:visible`), never ship a full framework to the page.
- ⚠️ Commands in AGENTS.md/README are unverified until the project is scaffolded.
