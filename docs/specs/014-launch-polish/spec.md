# Spec 014: Launch polish (metadata, share cards, crawl files, analytics, Lighthouse)
**Status:** Built (2026-12-10). Mobile Lighthouse 96 after the maintainer chose L9 option 4; 94 with every section mounted, accepted by the maintainer (see Build notes). L1–L9 approved as recommended on 2026-12-10: Vercel Hobby, page views now.
**Goal:** PROJECT.md goals #2 (one link to share), #3 (facts match the kit) and #4 (fast and accessible: Lighthouse ≥ 95)

Numbered 014: 013 is the close and footer (`docs/specs/013-cta-footer/`).

## Why
The page is nearly whole, but it isn't ready to be shared or found:
- A link pasted into Slack, X or LinkedIn shows no picture: there's no `og:image`.
- There's no canonical URL, `sitemap.xml` or `robots.txt`.
- The title and description still carry `TODO(spec 001)` in `layout.tsx`.
- Agents that read `/llms.txt` find nothing.
- Nobody knows whether people click Install.
- Nobody has measured the Lighthouse target in PROJECT.md goal #4.
- There's no `CHANGELOG.md` yet (AGENTS.md's definition of done says to add to it "once it exists").

## What's true today (checked 2026-12-09)
- `layout.tsx` has the title "codebase-docs-kit: the Markdown docs AI coding agents need", a description, `openGraph: { type: "website" }` and `twitter: { card: "summary_large_image" }`. There's no image, URL, `metadataBase` or icon.
- **Domain:** PROJECT.md says "TODO: domain name". The site has no canonical domain yet.
- Next.js 16.5.1 prerenders `opengraph-image.tsx` (`ImageResponse` from `next/og`), `sitemap.ts`, `robots.ts` and `force-static` route handlers at build time under `output: 'export'` (`node_modules/next/dist/docs/app/guides/static-exports.md`, "Route Handlers"; `…/metadata/opengraph-image.md`: "generated images are statically optimized").
- **Kit facts for `/llms.txt`:**
  - `plugin.json` has a one-line `description`.
  - The README's first paragraph says what the kit is.
  - The loader already has the guide's URL, the 10 templates (each with its Why and GitHub URL) and the templates and examples folders, all at the pinned commit.
- **The buttons the events attach to:**
  - Install: the header's "Install", the hero's "Install the skill", the close's "Install the skill", and later the Install section's "Download the skill".
  - GitHub: the header's GitHub link (with stars), the hero's secondary, and the close's "Star on GitHub".
  - Template copy: the gallery's Copy. Picker selections: the picker's type and phase radios. The gallery and the picker aren't on the page until the kit bump.
- **Lighthouse 13.7.0** is on npm, and Chromium is in the container. Nothing has been measured yet.
- **The analytics docs sites aren't reachable** from this container (vercel.com and plausible.io don't resolve), so the ADR's plan facts are marked TODO: verify.

## User stories
- As a **developer who got a link**, I want the preview card to say what the kit is, so I click.
- As **an AI agent** asked about the kit, I want `/llms.txt` to point me at the guide, templates and examples, so I read the real files.
- As **the maintainer**, I want to know how many visitors click Install, open GitHub, copy a template or use the picker, without cookies or a consent banner.
- As **a phone visitor**, I want the page to load fast and read well (Lighthouse ≥ 95, mobile).

## What gets built
**1. Metadata** (`layout.tsx`):
- **title:** "codebase-docs-kit: Markdown docs for AI coding agents" (L2).
- **description:** read from the kit's `plugin.json` at build, so it's the kit's own sentence and never drifts (L2).
- **Canonical:** `metadataBase` and `alternates.canonical` from `SITE_URL` (L3).
- **Also:** `og:url`, `og:site_name` "codebase-docs-kit", `og:title` and `og:description` (the same as above), `theme-color` from the brand tokens, and an `icon.svg` (the `initial` mark: "c" on the turquoise tile) as the favicon.

**2. The share image** (`src/app/opengraph-image.tsx`, 1200×630 PNG, written at build; `twitter-image` reuses it). It's dark, the site's own look:
- the hero's h1 "Your AI agent starts every session knowing nothing.", taken from the same constant as the hero (no second copy);
- beside it, a small file tree of the kit's fictional `fitzone-booking` repo, from `heroTree(kitContent)`, the same files the hero window writes;
- the logo mark and `codebase-docs`, and "v0.1.0 · MIT" read from the kit.

Fonts: SUSE and JetBrains Mono TTFs (both SIL OFL) committed under `src/app/og-fonts/` with their `OFL.txt`. Satori can't read woff2, and fetching from Google at build would add a network dependency (L5). No emoji, and no photographs.

**3. `sitemap.xml` and `robots.txt`** (`src/app/sitemap.ts`, `src/app/robots.ts`):
- The sitemap lists one URL, `SITE_URL/`, with `lastModified` set to the build date.
- `robots.txt` allows everything and names the sitemap in production. On preview deploys it disallows everything, and the page gets `noindex` too, so previews never compete with the real site (L3).

**4. `/llms.txt`** (`src/app/llms.txt/route.ts`, `force-static`, plain text in the llmstxt.org shape). Every line is built from `kitContent` at the pinned commit; nothing is typed by hand:
```
# codebase-docs-kit
> <plugin.json description>

<README's first paragraph>

Version v0.1.0, MIT. Site: <SITE_URL>

## Guide
- [The guide](<guide URL>): <the guide's title, read from its h1>

## Templates
- [AGENTS.md](<github URL>): <the kit's Why for it>
  … one line per template, 10 in all

## Examples
- [fitzone-booking](<tree URL>) …  (one line per examples/ folder; no description, since the kit has none outside the README table)

## Optional
- [Repository](<repo URL>) · [Skill: SKILL.md](<url>) · [File guide](<url>)
```
The loader gains `examplesList` (folder names under `examples/`, sorted, failing if empty) so the build reads them, not this file. `llms.txt` goes in the sitemap? No (L6).

**5. Analytics** ([ADR-0003](../../decisions/0003-analytics.md), proposed: Vercel Web Analytics):
- One client leaf, `src/components/Analytics.tsx`, mounted once in `layout.tsx`.
- It injects the same-origin script, only when `VERCEL_ENV=production`. Nothing loads in dev, tests or previews.
- One delegated listener sends an event for any element with `data-track`. The sections only gain attributes:
  - `install` `{from}` on the four Install buttons;
  - `github` `{from}` on the three GitHub links;
  - `template_copy` `{template}` on the gallery's Copy, sent only when the copy succeeds;
  - `picker_select` `{field, value}` on the picker's radios, on `change`, never on the default.
- No cookies, no localStorage, no IDs, no URLs or typed text in any event.
- PROJECT.md's analytics TODO and AGENTS.md's tracking guardrail are updated to name ADR-0003 as the one exception.

**6. Lighthouse, mobile** (Lighthouse 13.7.0 run locally on the built `out/` through `pnpm preview`, Chromium in the container, the default mobile emulation and throttling):
- Every category must reach ≥ 95: Performance, Accessibility, Best practices, SEO.
- The run lives in `scripts/lighthouse.mjs` (`pnpm lighthouse`), which writes the reports to `.lighthouse/` (git-ignored) and exits non-zero below 95. It's a local check, not CI (L8).
- Anything below 95 gets fixed in this spec, within the taste rules. If a fix would break a taste rule or the dealt design (say the hero's `silk-folds` WebGL costs Performance), I stop and ask rather than strip the deal.

**7. Docs:**
- `CHANGELOG.md`, new, Keep a Changelog with an "Unreleased" section listing what the page has gained (specs 002–014). It describes user-facing changes only, not the specs.
- `README.md`: the env vars (`SITE_URL`, and the build's `GITHUB_TOKEN`), `pnpm lighthouse`, analytics and the ADR, `/llms.txt`, and the share image.
- PROJECT.md (the analytics TODO, the status line), AGENTS.md (the guardrail's one exception, and the CHANGELOG step now live), ARCHITECTURE.md, DESIGN.md (the share image's look).

## Acceptance criteria
- [x] `out/index.html` has the title, the description (equal to `plugin.json`'s), the canonical URL, `og:url`, `og:image` (absolute, 1200×630), `twitter:card` `summary_large_image` with `twitter:image`, `theme-color` and an icon.
- [x] `out/og.png` (the file Next names: see Build notes) is 1200×630, shows the hero h1 and the file tree, and is made at build (no network).
- [x] `out/sitemap.xml` and `out/robots.txt` use `SITE_URL`. A preview build disallows everything and adds `noindex`.
- [x] `out/llms.txt` follows the llmstxt.org shape, every link is at the pinned commit, and tests check it against the kit (10 templates, the examples folders, the guide).
- [x] No production build without a real `SITE_URL` (L3).
- [x] Analytics: no cookies or storage writes (a test reads `document.cookie` and storage after clicks); events fire only for `data-track` elements with the allowed names and values (tests); nothing loads outside production.
- [x] Lighthouse mobile ≥ 95 in all four categories on the built page, reports kept locally, numbers in the build notes. (96 when built; 94 Performance once specs 007–010 were mounted, accepted by the maintainer on 2026-12-10.)
- [x] `CHANGELOG.md` exists; README, PROJECT.md, AGENTS.md, ARCHITECTURE.md and DESIGN.md are updated.
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass; the taste gate is run (no new FAILs from this spec).

## Edge cases
- **`SITE_URL` missing:**
  - locally and in tests, `http://localhost:3000`;
  - on a Vercel preview, `https://$VERCEL_URL` with `noindex`;
  - a production build fails with a clear message (L3).
- **`SITE_URL` with a trailing slash or a path:** normalised to the origin, and the build fails on a path.
- **The kit bump adds or removes a template or example:** `/llms.txt` and the share image follow, because both are built from `kitContent`.
- **A visitor's blocker drops the analytics script:** nothing breaks. `track()` is a no-op without it.
- **Not hosted on Vercel:** the analytics script path 404s quietly. Everything else is plain files.

## Out of scope
- Choosing or buying the domain (PROJECT.md TODO). `SITE_URL` takes it when there is one.
- A cookie banner: nothing needs one.
- Lighthouse in CI: it's a local check for now (L8).
- Per-section share images, or images for templates (one page, one image).
- The dealt moments (`iris-opens`, `word-highlight`): still unplaced, separate work.

## Open questions (recommendations first)
- **L1. Which analytics.** [ADR-0003](../../decisions/0003-analytics.md) compares the options.
  - *Recommend:* Vercel Web Analytics. Its script is same-origin, so AGENTS.md's fonts-only rule holds, and there's nothing to run. **But** I couldn't verify, from here, whether custom events need a Pro plan. I believe they do, and that Hobby records page views only.
  - So: **which Vercel plan is the project on?** On Pro, it's as written. On Hobby, choose (a) page views now and the four events once on Pro, or (b) hosted Plausible behind a same-domain rewrite in `vercel.json` (paid; it works on any host).
- **L2. Title and description.**
  - *Recommend:* the title "codebase-docs-kit: Markdown docs for AI coding agents" (the product name first, since it's what people search for), and the description read from `plugin.json`, the kit's own sentence. That makes it accurate by construction, and the kit owns its wording.
  - Alternative: keep today's title and description.
- **L3. Canonical URL.**
  - *Recommend:* the env var `SITE_URL` (server-side only; it never reaches the browser, so not `NEXT_PUBLIC_`).
  - A production build (`VERCEL_ENV=production`, or `NODE_ENV=production` with `CI` set) **fails** without it, so a wrong canonical can never ship.
  - Previews use `VERCEL_URL` with `noindex`, and local builds use localhost.
  - You set `SITE_URL` in Vercel when the domain exists. Until then, production builds fail, which is the point. Alternative: fall back to the `*.vercel.app` URL in production.
- **L4. The share image's words.** *Recommend:* the hero h1 (the headline you've approved), the tree, the mark and "v0.1.0 · MIT". Alternative: the close's line "Give your agent the context it's missing."
- **L5. Fonts in the repo.** *Recommend:* commit the two TTFs (~150 kB together, OFL, with license files) for the image only; they're never sent to visitors. Alternative: fetch them from Google Fonts at build, which adds a network dependency to every build.
- **L6. `/llms.txt` scope.**
  - *Recommend:* the shape above, with the kit's own words only. No `llms-full.txt`: PROJECT.md says the full guide isn't rendered on the site in v1, so link to it.
  - Leave `llms.txt` out of the sitemap, since it isn't a page.
- **L7. Event names and the "from" values.**
  - *Recommend:* the four events with the properties above.
  - The header's GitHub link counts as `github`, even though it's a link and not a button: it's the most-used way to reach GitHub.
  - Picker events fire on a change only, so the default pair isn't counted on every visit.
- **L8. Where Lighthouse runs.**
  - *Recommend:* locally, with `pnpm lighthouse` on the built page, and the numbers recorded in the build notes.
  - Running it in CI needs Chrome there, and its scores vary run to run, so a later spec could add it with a margin.
  - Mobile is the gate: ≥ 95 in all four categories. Desktop is run once for the record.
- **L9. When a fix fights the deal.**
  - *Recommend:* if Performance stays under 95 because of the dealt hero effect (WebGL `silk-folds`) or the fonts link, I stop and show you the numbers and the options: say the effect starting after first paint, which taste may already do, or its still fallback on phones.
  - I won't remove a dealt part on my own.

---

## Plan
- **Approach:**
  1. `src/content/site-url.ts` (`siteUrl()`, with the env rules and tests).
  2. Metadata in `layout.tsx`, plus `icon.svg`.
  3. `opengraph-image.tsx` and `twitter-image.tsx`.
  4. `sitemap.ts`, `robots.ts` and `llms.txt/route.ts` (all `force-static`).
  5. `Analytics.tsx`, plus `data-track` attributes on the sections.
  6. Lighthouse runs and fixes.
  7. Docs.
- **Files/modules:**
  - `src/app/layout.tsx`, `src/app/{icon.svg,opengraph-image.tsx,twitter-image.tsx,sitemap.ts,robots.ts}`, `src/app/llms.txt/route.ts`, `src/app/og-fonts/`
  - `src/content/{site-url.ts,llms.ts,og.ts}`, the loader (`examplesList`), `src/components/Analytics.tsx`
  - `data-track` on Header, Hero, Closing, Install, Templates (CopyButton) and Picker
  - `scripts/lighthouse.mjs`, `package.json` (`lighthouse` script; dev dependency `lighthouse`, dependency `@vercel/analytics` per L1)
  - `.gitignore` (`.lighthouse/`)
- **Tests:**
  - `siteUrl()` for each env case;
  - the metadata in `out/index.html` (a build test, or a render of `generateMetadata`);
  - `llms.txt` lines against the kit (and a kit copy with one template removed);
  - the share image's inputs (the h1 is the hero's constant, the tree is `heroTree`);
  - analytics: the listener sends only allowed names and properties, and nothing outside production; no cookie or storage writes.
- **Risks & rollback:**
  - Satori layout limits (flex only). Keep the image simple.
  - Lighthouse scores vary, so run three times and take the median.
  - Rollback is per part: each is a separate file.

## Tasks
- [x] 1. Answers to L1–L9 (and the Vercel plan).
- [x] 2. `siteUrl()`, metadata, the icon, and their tests.
- [x] 3. The share image (fonts, layout) and its test; look at it.
- [x] 4. `sitemap.xml`, `robots.txt`, `/llms.txt` and the loader's `examplesList`, with tests.
- [x] 5. Analytics leaf, `data-track` attributes, tests; ADR-0003 accepted; PROJECT.md and AGENTS.md updated.
- [x] 6. Lighthouse mobile ×3 (and desktop once): fix to ≥ 95, record the numbers.
- [x] 7. `CHANGELOG.md`, README, ARCHITECTURE.md, DESIGN.md; the taste gate; commit.

## Build notes (2026-12-10)
- **Share image is `/og.png`, not `opengraph-image.tsx`.** Under `output: 'export'` the file convention wrote `out/opengraph-image` with no extension, which a static host serves without `image/png`. A `force-static` route `src/app/og.png/route.tsx` calls `shareImage()` from `src/og/share-image.tsx`, and `layout.tsx` names it in `openGraph.images` and `twitter.images` with its size and alt.
- **Fonts are `.woff`, not TTF or woff2:** `ImageResponse` doesn't read woff2. The files come from the Fontsource npm packages (5.3.1; the Google Fonts repo wasn't reachable here), with both OFL texts, 92 kB in all, in `src/og/fonts/`.
- **`SITE_URL` is required only when `VERCEL_ENV=production`.** There's no CI, so a local `pnpm build` uses `SITE_URL` or `http://localhost:3000`. Previews use `https://$VERCEL_URL` and are noindex, with robots.txt `Disallow: /`. All three were checked by building.
- **No `@vercel/analytics` dependency.** `src/components/Analytics.tsx` writes the same queue stub and deferred `/_vercel/insights/script.js` that the package's `inject()` writes (checked in its `dist`). Events go through `window.va("event", …)` and are off behind `EVENTS_ON = false` in `src/content/analytics.ts` until the plan records them (ADR-0003).
- **Dev dependencies added:** `happy-dom` (DOM tests for the analytics leaf), and `lighthouse` with `chrome-launcher` for `pnpm lighthouse`. No runtime dependency.
- **Favicon:** Next's default `favicon.ico` was replaced with the `initial` mark, plus `icon.svg`.
- **`placedTemplates`** was split out of `galleryData`, because v0.1.0 has no Why column and no examples table. `llms.txt` lists the 10 templates without a Why until the kit has one. The gallery still requires both.
- **The loader's folder check now runs before it reads `examples/`**, so a missing folder still fails with "folder not found in the kit".
- **Taste gate:** `GATE: DONE` with 32 FAILs, the same as at spec 013. None are from this spec. They're the unmounted sections' links, the moment not built yet, two IntersectionObserver colour transitions and one section gap.

### Lighthouse (local, `pnpm lighthouse`, Lighthouse 13.7.0, simulated 4× CPU, 150 ms RTT)
| Run | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile, median of 3 | **74** (73/75/74) | 100 | 100 | 100 |
| Desktop, 1 run | 99 | 100 | 100 | 100 |

Mobile misses are LCP 4.1 s and TBT 500 ms. The LCP element is `p.hero__lead`, and 1.56 s of it is element render delay: the dealt hero entrance (`data-enter`) keeps the words at opacity 0 until `motion.js` runs. Experiments (Performance only, one run each):

| Change | Perf | LCP | TBT |
|---|---|---|---|
| None | 69 | 4.5 s | 580 ms |
| Effect scripts blocked | 81 | 3.9 s | 320 ms |
| Effect, diagrams and ui.js blocked | 85 | 3.7 s | 230 ms |
| Reduced motion (entrance off) | 86 | 1.4 s | 530 ms |
| Reduced motion and effect blocked | 94 | 1.5 s | 270 ms |

Both causes are dealt parts the taste skill says never to strip (the entrance, house rule 5; the one effect, `silk-folds`), and their scripts are kit files that can't be edited. Per L9 nothing was removed, and the numbers went to the maintainer.

**Decision (maintainer, 2026-12-10): option 4.** Under 640px the hero shows at rest and the effect shows its CSS still. Desktop keeps both. It uses the kit's own switches, and no kit file is edited:
- The head line in `layout.tsx` adds `m-enter` only from 640px up. Without it, `motion.js` marks the hero `is-still` and shows the words at once.
- A small module before `system.js` imports `fx.js` and sets `config.forceFallback = true` under 640px. `system.js` imports the same module (same URL), so `silk-folds` draws its CSS still in the same colours, with no WebGL context.

This overrides taste house rule 5's "every hero enters" on phones only (recorded in DESIGN.md, Motion).

| After option 4 | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile, median of 3 | **96** (95/97/96) | 100 | 100 | 100 |
| Desktop, 1 run | 97 | 100 | 100 | 100 |

The remaining mobile flag is TBT at 210 ms (the diagrams and `ui.js`), within the 95 target.

### After the kit-v0.2.0 sections were mounted (2026-12-10)
Mounting the picker, gallery, how it works and install took mobile Performance from 96 to 86 (TBT 570 ms). Leaving out the picker gave 92 and the gallery 93: the cost was style, layout and script work across a longer page, not HTML size (folding the picker, spec 007, made the page 40% smaller and moved nothing). Maintainer, option 3:
- **`content-visibility: auto`** on every section below the hero, with each section's screens (`--h`, `--hm` on a phone) less its padding (`--padt`, `--padb`) as the placeholder height. On a phone `#layers` and `#templates` grow past their screens, so they're laid out as usual there. Links to every section land exactly where they do without it (checked at 1440 and 390). Style and layout went from 1.6 s to 0.8 s.
- **The gallery loads templates when opened** (spec 008 build notes).
- **Zod left the browser:** `PickerSync` imported `src/content/picker.ts`, which imports the kit schema. Its defaults and `parseQuery` moved to `src/content/picker-query.ts` and the project types to `src/content/kit/project-types.ts`, neither importing zod: a 124 kB chunk (36 kB gzipped) is gone.
- **Fades only after an action:** with sections rendered as they near the screen, the shown-panel fades would run on scroll, and Lighthouse read the picker rows and the gallery header mid-fade (desktop accessibility 97). `Interacted.tsx` marks a section `data-picked` on the first click, key or change, and the fades need it.

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile, median of 3 | **94** (94/95/91) | 100 | 100 | 100 |
| Desktop, 1 run | 99 | 100 | 100 | 100 |

TBT is 270–360 ms across runs. What's left is React hydrating the page (about 210 ms), the Next.js runtime, and the taste kit's `motion.js` and `diagram.js` (about 150 and 115 ms). Taste gate: 22 FAILs, none new.

**Accepted at 94 (maintainer, 2026-12-10, option 1).** Single runs range from 91 to 96, so 94 and 95 are within run-to-run noise; the other three categories are 100 and desktop is 99. No further trimming in this spec. `pnpm lighthouse` still exits non-zero under 95; read a 94 median as the accepted baseline, and treat anything lower as a regression to fix. Options left for later, if the score matters again: lighter static markup in How it works and the gallery's first template (less to hydrate), or holding the `#tools` diagram still on phones (needs a check against the taste rules first).
