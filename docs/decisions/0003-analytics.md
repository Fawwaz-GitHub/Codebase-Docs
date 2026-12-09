# ADR-0003: Privacy-friendly analytics, cookieless, with four custom events

- **Status:** Proposed (2026-12-09), waiting for the maintainer (spec 014, L1)
- **Date:** 2026-12-09
- **Deciders:** Fawwaz (maintainer)

## Context
PROJECT.md lists "tracking cookies or third-party ad/analytics scripts" as a non-goal, with an open TODO: "decide whether privacy-friendly, cookieless analytics is wanted". Its proposed success metric counts clicks on the install button, "only if analytics is approved". The maintainer has now asked for cookieless analytics that counts four things:
- the install button;
- the GitHub button;
- template copies;
- file picker selections.

AGENTS.md allows one third-party request (the Google Fonts `<link>`), and the site is a static export hosted on Vercel (ADR-0002).

Constraints this has to meet:
- No cookies, localStorage IDs or fingerprinting, so no consent banner.
- No third-party script or request beyond the fonts.
- No personal data in any event: names and fixed values only, never a URL a visitor typed or anything they wrote.
- Small: AGENTS.md asks before any client dependency over ~30 kB gzipped.
- Nothing to run or babysit (PROJECT.md: solo maintainer).

**Not verified here.** This container can't reach vercel.com or plausible.io, so the plan facts below are from memory and marked. Check them before accepting.

## Options considered
1. **Vercel Web Analytics** (`@vercel/analytics`, `inject()` + `track()`)
   - ✅ The script is served from the site's own domain (`/_vercel/insights/script.js`; checked in the package's `dist`). There's no third-party request, so AGENTS.md's fonts-only rule holds.
   - ✅ Cookieless. TODO: verify on vercel.com/docs/analytics/privacy-policy. My understanding: no cookies; a visitor is a hash of the request that resets daily.
   - ✅ Nothing to set up beyond "Enable" in the Vercel project.
   - ✅ The package's browser part is small (TODO: measure in the build; expected 1–2 kB gzipped).
   - ⚠️ **Custom events may need a paid plan.** TODO: verify on vercel.com/docs/analytics/custom-events. My understanding: page views work on Hobby, but `track()` events are recorded only on Pro and Enterprise. If the project is on Hobby, the four events would be sent and silently dropped.
   - ⚠️ It only works on Vercel. On another host the script path 404s and nothing is counted. The site still works.
2. **Plausible** (hosted, or self-hosted Community Edition)
   - ✅ Cookieless, with custom events and properties on every plan (TODO: verify on plausible.io/data-policy).
   - ✅ Works on any host.
   - ⚠️ Hosted Plausible is paid (TODO: verify the price) and loads its script from `plausible.io`. That's a second third-party request, unless a `vercel.json` rewrite proxies it through the site's domain.
   - ⚠️ Self-hosting is a server to run, which PROJECT.md rules out.
3. **None.** Nothing to verify or pay for. No numbers, so the success metric stays unmeasured.

## Decision (proposed)
**Vercel Web Analytics**, if the Vercel project is on a plan that records custom events. If it's on Hobby, either:
- turn on page views only now and record the four events once on Pro; or
- choose hosted Plausible behind a same-domain rewrite.

The maintainer decides (spec 014, L1).

How it's built, whichever service:
- One client leaf (`src/components/Analytics.tsx`) loads the script and listens for clicks and changes on elements marked `data-track="…"`. Sections only add the attribute and never import analytics code.
- Swapping the service later changes that one file.
- Four events, fixed names, only these properties:
  - `install` with `{ from: "header" | "hero" | "close" | "install" }`;
  - `github` with `{ from: "header" | "hero" | "close" | "footer" }`;
  - `template_copy` with `{ template: <kit file name> }`;
  - `picker_select` with `{ field: "type" | "phase", value: <kit id> }`.
- Nothing loads in development, in tests or on preview deploys. Only production counts.
- No cookies, no localStorage, no IDs. The theme's `localStorage.theme` is unrelated and stays.

## Consequences
- ✅ The success metric can be measured. PROJECT.md's TODO becomes "cookieless analytics, ADR-0003", and AGENTS.md's guardrail names this one allowed exception.
- ✅ Events come from attributes, so the picker and the gallery count as soon as they're mounted at the kit bump, with no new analytics code.
- ⚠️ A dependency is added (`@vercel/analytics`), justified in the PR.
- ⚠️ Numbers are approximate: blockers drop some visitors. Nothing on the site depends on them.
