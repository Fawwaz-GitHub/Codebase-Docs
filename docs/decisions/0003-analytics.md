# ADR-0003: Privacy-friendly analytics, cookieless, page views now and four events later

- **Status:** Accepted (maintainer, 2026-12-10: "I'm on Hobby, page views now")
- **Date:** 2026-12-09 (proposed) · 2026-12-10 (accepted)
- **Deciders:** Fawwaz (maintainer)

## Context
PROJECT.md listed "tracking cookies or third-party ad/analytics scripts" as a non-goal, with an open TODO: "decide whether privacy-friendly, cookieless analytics is wanted". Its proposed success metric counts clicks on the install button, "only if analytics is approved". The maintainer asked for cookieless analytics counting four things:
- the install button;
- the GitHub button;
- template copies;
- file picker selections.

AGENTS.md allows one third-party request (the Google Fonts `<link>`), and the site is a static export hosted on Vercel (ADR-0002).

Constraints:
- No cookies, localStorage IDs or fingerprinting, so no consent banner.
- No third-party script or request beyond the fonts.
- No personal data in any event: names and fixed values only, never a URL a visitor typed or anything they wrote.
- Small, with nothing to run or babysit.

**Not verified here.** This container can't reach vercel.com or plausible.io. The plan facts below are the maintainer's and from memory; check them against Vercel's docs when moving to Pro.

## Options considered
1. **Vercel Web Analytics**
   - ✅ The script is served from the site's own domain (`/_vercel/insights/script.js`, as `@vercel/analytics` writes it; checked in that package's `dist`), so there's no third-party request.
   - ✅ Cookieless (TODO: verify on vercel.com/docs/analytics/privacy-policy).
   - ✅ Nothing to set up beyond "Enable" in the Vercel project.
   - ⚠️ Custom events are believed to be recorded only on Pro and Enterprise (TODO: verify). On Hobby they'd be sent and dropped.
   - ⚠️ It only works on Vercel. On another host the script path 404s and nothing is counted. The site still works.
2. **Plausible** (hosted, or self-hosted Community Edition)
   - ✅ Cookieless, with custom events on every plan.
   - ⚠️ Hosted is paid and loads its script from `plausible.io` (a second third-party request unless proxied).
   - ⚠️ Self-hosting is a server to run.
3. **None.** No numbers.

## Decision
**Vercel Web Analytics, page views only for now** (the project is on Hobby). The four events are built and wired, and stay **off** until the plan records them.

How it's built:
- **No dependency.** `src/components/Analytics.tsx` (a client leaf, mounted once in `layout.tsx`) writes the same queue stub and deferred same-origin script that `@vercel/analytics`' `inject()` writes. It does this only when the build is production on Vercel (`VERCEL_ENV=production`); nothing loads in dev, tests or previews.
- **Events** come from one delegated listener that reads `data-track` attributes. Sections add the attribute with `trackAttrs()` and never import analytics code.
- **Allowed values** (`src/content/analytics.ts`, checked at build and in the browser):
  - `install` with `{ from: "header" | "hero" | "close" | "install" }`;
  - `github` with `{ from: "header" | "hero" | "close" | "footer" }`;
  - `template_copy` with `{ template: <kit file name> }`, sent only after the copy succeeds (the copy button fires `site:copied`);
  - `picker_select` with `{ field: "type" | "phase", value: <kit id> }`, on change only.
- **To turn events on** (on Pro): set `EVENTS_ON = true` in `src/content/analytics.ts`. Nothing else changes.
- No cookies, no localStorage, no IDs; a test checks it. The theme's `localStorage.theme` is unrelated and stays.

## Consequences
- ✅ Page views are measured now; the click metric is one line away.
- ✅ PROJECT.md's TODO is resolved, and AGENTS.md's guardrail names this one exception.
- ✅ The picker and the gallery count as soon as they're mounted at the kit bump (their attributes are already there).
- ⚠️ Numbers are approximate: blockers drop some visitors. Nothing on the site depends on them.
- ⚠️ Moving off Vercel means swapping `Analytics.tsx` (one file).
