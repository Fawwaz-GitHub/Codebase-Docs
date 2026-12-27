# ADR-0002: Next.js (App Router) + Tailwind CSS, static export

- **Status:** Accepted
- **Date:** 2026-12-08
- **Deciders:** Fawwaz (maintainer)

## Context
The site is one mostly static page: a landing page, a template gallery and an interactive file picker. It has no backend (see PROJECT.md non-goals). It should be fast, accessible and free to host, and easy for a solo maintainer and AI agents to change. An earlier draft of this ADR proposed Astro. It was never accepted, and the maintainer chose Next.js instead.

## Options considered
1. **Next.js App Router + Tailwind, `output: 'export'`**: the maintainer's choice and familiar to most agents. Server Components render at build time, and the picker is one client component / ships a React runtime, so the bundle needs watching.
2. **Astro + Tailwind**: zero JS by default / not the maintainer's preferred stack.
3. **Plain HTML + CSS**: nothing to upgrade / no components, and the build-time content loader would be hand-rolled.

## Decision
Next.js (latest stable, App Router), TypeScript strict, Tailwind CSS v4, pnpm, `output: 'export'` (fully static `out/`). Design system and font loading follow the taste skill (see DESIGN.md). Hosting: Vercel (preview per PR). GitHub Pages or Netlify work too, because the output is plain files.

## Consequences
- ✅ One static `out/` folder; hosting is swappable.
- ✅ Content is read in Server Components at build time, with no runtime data fetching.
- ⚠️ Static export rules out route handlers with dynamic data, middleware/proxy, ISR, `next/image` optimisation (use `unoptimized`) and cookies/headers. None of these is needed.
- ⚠️ Keep `"use client"` to the leaf components that need it (copy button, Tabs, picker) so most of the page ships as HTML.
