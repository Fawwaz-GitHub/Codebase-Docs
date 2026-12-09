# Spec 013: Close and footer
**Status:** Draft (2026-12-09). Waiting for answers to C1–C9.
**Goal:** PROJECT.md goal #2 (install in one click, GitHub reachable from every page) and #3 (every fact matches the kit)

Numbered 013: 012 is the FAQ (`#faq`).

## Why
The page has no ending. After #faq it just stops: no last call to install, no footer, and nothing that says which kit version the site describes. The gate's `cta` and `text-only` FAILs sit on #faq only because it's the last section. Spec 001 lists a Close (`close-type`, dealt) and a Footer (`footer-columns`, dealt).

## What's true today (checked 2026-12-09)
- **Kit releases:** one, `v0.1.0` (2026-12-06), the same as the pinned submodule's `plugin.json`. The hero already shows `v0.1.0`, read from `plugin.json`.
- **This site's repo:** `Fawwaz-GitHub/Codebase-Docs` is public. Its only branch, and so its default, is `claude/awesome-hopper-chde1e`; there's no `main` yet.
- **The kit's license:** MIT (`LICENSE`, read by the loader as `kit.license`).
- **Icons on the page:** seven lucide glyphs (ISC), listed in `public/icons/icons-credits.json`. Nothing credits them yet.

## User stories
- As a **developer who read to the end**, I want one last, obvious way to install, so I don't scroll back up.
- As a **visitor**, I want the kit's guide, templates, examples, repo and license one click away from the bottom of the page.
- As **anyone checking accuracy**, I want to see which kit version the site describes.

## Layout
**Close** (`section.section.closing__cta.close--type#get-started`, plain ground, one screen at every size), the dealt `close-type`:
- The h2 "Give your agent the context it's missing." (7 words, at most 8) on the left line.
- One `.t-small.muted` line under it: "Free and open source, MIT licensed." (see C4).
- `a.btn.btn--primary.btn--xl` "Install the skill" → `#install`, across the `.wrap`: 88px tall, the label in the display face at 32px. On a phone it's full width, 48px tall, with an 18px label.
- "Star on GitHub" → the kit repo, as the `arrow` `.link` under the button (C1).
- No picture and no ground: the button is the picture (taste).

**Footer** (`footer.footer.footer--columns`, the base ground), the dealt `footer-columns`:
- **Company block (span 4):** the `initial` mark and "codebase-docs" as in the header, then `p.footer__lede`, one line of at most 8 words in the display face at 28px (C5).
- **One link column, "The kit" (span 2):** Guide, Templates, Examples, GitHub, MIT License (C6).
- **Legal row (`.footer__legal`):**
  - "Kit version v0.1.0", linking to that release's page (C2);
  - "This site's docs were set up with the codebase-docs skill: read its PROJECT.md" (C3);
  - "Made by Mohammed Fawwaz" → https://fawwaz.co.in;
  - the credits line last: "Icons: Lucide (ISC)" (C7).
- **At 390:** the block, the column, then the legal row stacked.

**Link targets** (all built from the loader, at the pinned commit unless said otherwise):

| Link | Target |
|---|---|
| Install the skill | `#install`: on the page from the kit bump; until then it's one of the gate's open `links` FAILs, as the hero's is |
| Star on GitHub, GitHub | `kit.repoUrl` |
| Guide | the guide at the pinned commit (`docs` entry for `guide/AI_ERA_CODEBASE_DOCS_GUIDE.md`) |
| Templates | `tree/<commit>/skills/codebase-docs/templates` |
| Examples | `tree/<commit>/examples` |
| MIT License | `LICENSE` at the pinned commit; the label is `${kit.license} License` |
| Kit version | `releases/tag/v<version>` |
| PROJECT.md | `https://github.com/Fawwaz-GitHub/Codebase-Docs/blob/HEAD/PROJECT.md` (`HEAD` follows the default branch, so it survives the move to `main`) |
| Made by | `https://fawwaz.co.in` |

**Motion** (emilkowalski-motion, inside the taste layer):
- The big button steps on hover and presses on click (taste `arrow`, as-is).
- Links draw their underline.
- Nothing enters on scroll and nothing loops. It all rests under reduced motion.

## Data
`src/content/site.ts` holds the site's own facts, which aren't the kit's:
- the repo URL;
- the PROJECT.md link;
- the maker's name and URL;
- the close's copy.

Each kit fact comes from `kitContent`:
- the version, from `plugin.json`;
- the license, from `LICENSE`;
- the repo URL and commit;
- the guide URL, from `docs`.

**Release check** (C2), in `pnpm content`:
- GET `/repos/{kit}/releases/latest`, with `GITHUB_TOKEN` when set, as spec 010 does.
- If the latest tag equals `v<plugin.json version>`: fine. The content records `kitRelease: { tag, url }`.
- If it's newer: a build warning, "the kit released vX; the site still describes vY: bump the submodule".
- If the pinned tag has no release, or the lookup fails (no network, rate limit): a warning, and the version still shows. It links to the tag page only if the release was found; otherwise it's plain text.
- Never shows a version other than the pinned one.

## Acceptance criteria
- [ ] The close: one h2 (≤ 8 words), one line, one big primary button to `#install`, and "Star on GitHub" as a link to the kit repo. No second button, no picture, no ground.
- [ ] The footer: the company block and lede, "The kit" links, and the legal row with the version, the PROJECT.md line, "Made by Mohammed Fawwaz" and the credits.
- [ ] Every kit link and fact is built from `kitContent`, at the pinned commit. No URL is typed by hand except the site's own (`site.ts`).
- [ ] The kit version shown equals `plugin.json`'s, so it agrees with the hero. The build warns when a newer release exists, or when the lookup fails.
- [ ] One `<footer>` landmark. External links are plain `<a>` (no `target="_blank"` unless C8 says so).
- [ ] Close: one screen at 1440, 1024, 820, 768 and 390. The footer sits under it and needs no screen of its own.
- [ ] Taste checks: copy-lint, consistency, the layout check at five sizes, dark and light, JS on and off, the gate.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- **No network at build:** a warning, and the version still shows (from `plugin.json`) without a link.
- **The kit renames `examples/` or `templates/`:** the loader already fails on missing template and example folders. The footer's tree links use the same paths.
- **`#install` isn't on the page yet:** the button stays a dead link until the kit bump, like the hero's. Nothing is invented to fill the gap.

## Out of scope
- The dealt moments (`iris-opens`, `word-highlight`). The gate's `moment-none` stays open. `close-type` forbids a ground behind the close, so `iris-opens` doesn't fit here.
- Social icons, a newsletter field, Privacy or Terms pages: there's nothing to link to, and they're non-goals.
- A star count in the close. The header already shows the real one (spec 002).

## Open questions (recommendations first)
- **C1. Two buttons vs `close-type`.** The dealt close is "one big line and one big primary button"; taste lists "a second button" as the recipe's mistake. *Recommend:* "Install the skill" as the big primary, "Star on GitHub" as the `arrow` `.link` under it: the same words, a quieter form. *Alternatives:* (b) two equal buttons, which breaks the recipe and likely the checker; (c) re-deal to `close-word`, which needs a reason the skill accepts.
- **C2. "Read from the kit's latest release at build time".** The site describes the pinned submodule (ADR-0001). If the footer showed the latest release, then the day the kit releases v0.2.0 the footer would say v0.2.0 while the hero (`plugin.json`) and every template on the page are still v0.1.0. That breaks goal #3 and the gate's `fact-agree`.
  - *Recommend:* show the pinned version. At build, look up the latest release and warn when it's newer, so you know to bump.
  - *Alternatives:* (b) show the latest release as you wrote it; (c) fail the build when a newer release exists. That keeps the site honest, but every kit release blocks site deploys until the bump.
- **C3. The em dash.** "…set up with the codebase-docs skill — read its PROJECT.md". copy-lint is already over its em-dash budget (3 against 2). *Recommend: a colon:* "This site's docs were set up with the codebase-docs skill: read its PROJECT.md". The link is "read its PROJECT.md", with the file name in mono.
- **C4. The close's grey line.** `close-type` takes an optional line, and the copy rules want a hard fact near an action. *Recommend: "Free and open source, MIT licensed."* (the license is read from the kit). Alternatives: none, or the version ("v0.1.0, MIT licensed").
- **C5. The footer lede** (at most 8 words, display face). *Recommend: "Markdown docs that give AI agents context."*, which echoes the kit's README line ("Which Markdown files give AI coding agents the context…") without copying it. Alternative: no lede (the recipe wants one).
- **C6. Footer columns.** The recipe wants the columns named and ordered as the nav (Why, Picker, Templates, Install, FAQ). Your list is kit resources. *Recommend: your five links as one column, "The kit", and no sitemap column:* the header is sticky and already is the sitemap, and two "Templates" links (one `#templates`, one GitHub) would confuse. If the checker FAILs the columns, add an "On this page" column in nav order.
- **C7. Icon credits.** Taste wants licence credits in one footer line. Lucide's ISC license needs no credit on the page, but taste asks for it. *Recommend: "Icons: Lucide (ISC)"*, linking to lucide.dev, last in the legal row.
- **C8. External links.** *Recommend: same tab, no `target="_blank"`* (taste's link look, and the visitor decides). Alternative: new tab for GitHub and fawwaz.co.in, with `rel="noopener"` and a visible cue.
- **C9. Spec 001's footer note.** Spec 001 also listed "issues only, no PRs for now", linking to CONTRIBUTING. You didn't list it, and the FAQ already says "Open an issue". *Recommend: drop it,* and update spec 001's footer line to point here.

---

## Plan
- **Approach:**
  - `site.ts` and the release check first.
  - Then `Close.tsx` (the starter's `close--type` markup) and `Footer.tsx` (the starter's `footer-columns` markup).
  - Mount both after #faq on the live page.
- **Files/modules:**
  - `src/content/site.ts`
  - `src/content/kit/release.ts`: add `findLatestRelease`
  - `scripts/build-content.ts`: the check and its warning
  - `schema.ts`: `kitRelease: { tag, url } | null`
  - `src/components/sections/Close.tsx`, `src/components/sections/Footer.tsx`
  - `globals.css`: "close and footer (spec 013)"
  - `page.tsx`
- **Tests:**
  - the release check (same tag, newer tag, missing tag, network error, using a fake fetch as spec 010's tests do);
  - links built from a kit copy's commit;
  - markup: one h2 in the close, one primary button, the star link, one `<footer>`, the version equal to `plugin.json`'s, and the PROJECT.md link.
- **Docs:** DESIGN.md "Close" and "Footer" paragraphs, spec 001 (Close, Footer), the PROJECT.md status, ARCHITECTURE.md (the release check).
- **Risks & rollback:**
  - A build-time network call. It warns and never fails, so a flaky API can't block a deploy.
  - Rollback: unmount both.

## Tasks
- [ ] 1. Answers to C1–C9.
- [ ] 2. `site.ts`, `findLatestRelease`, the content check and its tests.
- [ ] 3. `Close.tsx` and `Footer.tsx`, mounted after #faq; markup tests.
- [ ] 4. CSS and motion (emilkowalski-motion, inside the taste layer).
- [ ] 5. Taste checks at five sizes, dark and light, JS on and off; the gate; screenshots.
- [ ] 6. DESIGN.md, spec 001, PROJECT.md, ARCHITECTURE.md.
