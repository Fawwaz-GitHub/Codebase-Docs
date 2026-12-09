# Spec 006: Five layers of project context
**Status:** Done (built 2026-12-09). L1–L9 accepted; the staircase kept by the maintainer after review
**Goal:** PROJECT.md goal #1 (why it matters) · #3 (every fact matches the kit)

Numbered 006 because 005 is the before/after section (the request said 005-five-layers).

## Why
The problem section names six failures, and the before/after section shows one. This section gives the model behind both: docs come in five layers, each answering one question. Most repos skip the first layer. A visitor leaves knowing which file answers which question, and why `PROJECT.md` comes first.

## The kit fact this rests on
The kit's full guide has this exact model: `kit/guide/AI_ERA_CODEBASE_DOCS_GUIDE.md`, §4 "The Five Layers of Project Context". It is a table of layer, question and key files, followed by "**The most commonly missing layer is #1.** Teams jump straight to "how" — and agents happily build the wrong thing, very efficiently."

Your copy is a shorter version of it:
- **Layer names and order:** the same as the kit.
- **Questions:** shortened.
- **Files:** a subset of each row. The kit also lists `docs/DATA.md`, `docs/API.md` and `docs/TESTING.md` under How, `docs/OBSERVABILITY.md` under Operate, and the PR template under Collaborate.
- **Callout:** your sentence matches the kit's point.

See L2 and L3.

## User stories
- As a **developer new to agent docs**, I want one picture of which file answers which question, so I know where to start.
- As a **solo builder**, I want to see that the first layer is one file, so starting is cheap.
- As a **keyboard or screen-reader user**, I want every layer, question and file as real text, reachable without a mouse.
- As a **phone user**, I want to open one layer at a time instead of reading a long staircase.

## Content (your copy)
| Item | Text |
|---|---|
| Section | `<section id="layers">` after `#before-after` (L1). Not in the header nav. |
| h2 | Five layers of project context |
| Callout (layer 1) | Most repos skip this layer — so agents build the wrong thing, efficiently. |

| # | Layer | Question | Files (mono file-name badges) |
|---|---|---|---|
| 1 | Why | What is this and why does it exist? | `PROJECT.md` |
| 2 | What | What exactly are we building? | `docs/specs/` · `docs/GLOSSARY.md` |
| 3 | How | How is it built, styled and tested? | `AGENTS.md` · `docs/ARCHITECTURE.md` · `DESIGN.md` · `docs/decisions/` |
| 4 | Operate | How do we ship, secure and fix it? | `docs/runbooks/` · `SECURITY.md` · `CHANGELOG.md` |
| 5 | Collaborate | How do people and agents join in? | `CONTRIBUTING.md` · `docs/HANDOVER.md` · `docs/ONBOARDING.md` |

About 70 words in total, within taste's 60–80 per screen. The heading has a noun ("layers"), so it passes the copy rule as written.

## Acceptance criteria
**Data and drift**
- [x] The five layers are a typed array, `FIVE_LAYERS`, in the component (like spec 004's cards): `{ n, name, question, files, callout? }`. The JSX holds no layer text.
- [x] A build-time check against the kit's guide §4 table (L2):
  - the five names exist, in this order;
  - each listed file appears in that layer's "Key files" cell;
  - each file is a path the kit places (`kitPlaces`, as in specs 004 and 005).
  
  If the kit renames a layer or moves a file between layers, `pnpm build` fails and names the layer.

**Desktop, from 1024px: the stepped diagram**
- [x] `section.section#layers`, plain ground (DESIGN.md: "the rest plain"), `aria-labelledby` its h2, one `.wrap`, **one screen** at 1440×900 and 1280×800.
- [x] Five steps left to right in five equal columns inside the wrap, rising like a staircase: Why is the lowest step (the foundation) and Collaborate the highest. Each step is lifted by one step height (about 48px at 1440). A single SVG line draws the stair edge behind the steps: hairline `--line`, `aria-hidden`, scaled with the grid.
- [x] Each step shows its number (mono), the layer name (`h3`) and the question, always as real text. Under them are the files as `<Badge tone="file">`.
- [x] **Layer 1 is highlighted:**
  - its stretch of the stair line and its number are in the accent;
  - the callout sits in the empty space above it (the stairs rise to the right, so the top-left is free);
  - a short accent leader joins the callout to the step;
  - the callout is linked to the step with `aria-describedby`.
- [x] **Hover and focus (L4):** the files are visible at rest. Pointing at a layer, or focusing it, brings it forward:
  - its stair segment lights in the accent;
  - its badges' borders go to `--line-strong`;
  - the step rises 2px;
  - the other layers fade to about 55%.
  
  It runs 160–200ms with the taste `--ease`, using transform, opacity and colour only. Leaving restores it. Under reduced motion it changes colour and opacity only, with no rise.
- [x] Nothing moves by itself or with the scroll. No loop, so no pause button is needed (L6).

**Below 1024px: the accordion**
- [x] The same markup as a vertical list of native disclosures (`<details>` / `<summary>`, L5). Each summary is "1 · Why", with the question under it. The files are inside.
- [x] Layer 1 is open on load, with the callout shown inside it. The others are closed, and several can be open at once.
- [x] Opening a layer never animates height (taste: "nothing ever animates height"). The files fade in and rise 6px over 180ms. Under reduced motion they appear at once.
- [x] The keyboard comes free with `<details>`: Tab reaches each summary and Enter or Space toggles it. A 44px tap target, and the visible taste focus ring.
- [x] One or two phone screens (`--hm`), whatever the layers hold.

**Without JS / assistive tech**
- [x] With no JS the accordion still works (it's native). On desktop every layer shows open, because CSS shows the content of a closed `<details>` from 1024px, as taste's own FAQ rule does.
- [x] Screen readers hear an ordered list of five layers, each "Layer 1, Why: What is this and why does it exist? Files: PROJECT.md". The SVG line is `aria-hidden`. Nothing is put in only by CSS.

**Checks**
- [x] `copy-lint`, `consistency` and the layout check at 1440, 1280, 1024, 820, 768 and 390 in dark and light; no `hidden-content` and no `no-visual` for this section.
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass. Tests cover the guide-table parser and its drift errors, and the layer data check.

## Edge cases
- **Long file names at 1024–1279** (`docs/ARCHITECTURE.md` in a column about 170px wide): badges wrap onto their own lines and never get cut off. If a name still doesn't fit, the step text drops a size there (checked by the layout check).
- **The kit adds a sixth layer, or drops one:** the build fails. A change of shape needs a decision (AGENTS.md: ask).
- **Light theme:** accent and line tokens only; checked by the contrast check.
- **Touch at desktop widths** (a tablet in landscape): files are visible at rest, so nothing depends on hover.

## Out of scope
- The two dealt moments. The callout is 13 words, and `word-highlight` needs 12–40 words in a one-screen section of its own, so it doesn't fit here (L7).
- Rendering the full guide (a PROJECT.md non-goal; L3 links to it instead).

## Open questions: decisions to make (recommendation first)
- **L1. Number, id and place:** `006-five-layers`, `#layers`, right after `#before-after`, not in the nav (the nav's five links are fixed by spec 002). *Recommend: yes.*
- **L2. Check your copy against the kit's guide.** The layers are kit facts, so the loader should read the guide's §4 table (a **new loader field**, `layers`, from a new kit file; AGENTS.md says to ask). Your shorter questions stay as site copy, and the build checks the layer names, order and files against the kit. *Recommend: yes.* (Alternative: show the kit's own questions word for word from the loader. That's the most accurate, but they're about twice as long and push the section past 80 words.)
- **L3. Your file subset.** The kit lists five more files: `docs/DATA.md`, `docs/API.md`, `docs/TESTING.md`, `docs/OBSERVABILITY.md` and the PR template. *Recommend: keep your subset, and add one plain link under the diagram, "See every file by layer in the guide"*, to §4 of the guide on GitHub at the pinned tag (the URL built from the loader's `repoUrl`). (Alternatives: list them all, or "+3 more" on a step.)
- **L4. "Reveal" on desktop: visible at rest, brought forward on hover or focus.** Taste FAILs text that stays hidden at rest (`hidden-content`). Hover-only content also fails touch laptops and anyone who doesn't think to point. So the files show quietly at rest, and hover or focus lights the layer and dims the rest. *Recommend: yes.* (Alternative: a true reveal, one layer open at a time with layer 1 open by default. Click, Enter, hover or focus opens a layer, closed layers are `hidden`, and it needs a small client script. That passes the checks, but one layer at a time on a one-screen diagram hides most of the picture.)
- **L5. Accordion on native `<details>`**, not a scripted one. It's keyboard-operable, announced as expanded or collapsed, and works without JS. On desktop the summaries can't close their layer, the same as taste's FAQ. *Recommend: yes.* Breakpoint at 1024, like the before/after panels; at 1024 five columns are about 170px each, which is the tightest the badges fit.
- **L6. Still, no loop.** The diagram card in taste may pulse (a dot running along the stair line), but emilkowalski-motion says no decorative loops, and the content is a model, not a process. *Recommend: still.*
- **L7. No moment here** (see Out of scope). *Recommend: yes.*
- **L8. Stairs rise from Why.** The guide says agents need the layers "roughly in this order", so Why is the foundation, the lowest step, with the callout above it. *Recommend: yes.* (Alternative: stairs falling from Why at the top left. That gives layer 1 more weight, but then the callout competes with the h2.)
- **L9. Section height:** one screen on desktop. On a phone it takes one screen with only layer 1 open, and it grows if more are opened (taste: a section grows with what it holds). *Recommend: yes.*

---

## Plan
- **Approach:**
  - `parse-guide.ts` reads §4 of the guide with the existing mdast parser. It finds the table under the "Five Layers" heading and gives `layers: { n, name, files[] }[]`, which is zod-checked.
  - `assertLayers(FIVE_LAYERS, kitContent)` runs in `page.tsx` beside the other checks.
  - `Layers.tsx` is a Server Component: `<ol>` of `<li><details>`, the stair SVG, and the callout. No client JS: the `open` attribute is server-rendered, and the CSS handles desktop.
  - CSS goes in `globals.css` under "five layers (spec 006)", tokens only.
- **Files/modules:**
  - `src/content/kit/parse-guide.ts`, `schema.ts`, `load.ts`, `parse.test.ts`
  - `src/content/layers.ts` (+ test): the check
  - `src/components/sections/Layers.tsx`
  - `src/app/page.tsx`, `src/app/globals.css`
  - `DESIGN.md`, this spec, the PROJECT.md status
- **Data:** `KitContent` gains `layers` (exactly 5 expected) and `guidePath` for the link.
- **Tests:** the parser on the real guide; drift cases (a layer renamed, a file moved, a sixth row, the table missing); Playwright at six widths, both themes, JS off, reduced motion; keyboard through the summaries.
- **Risks & rollback:** the guide is prose that may change shape more often than the templates, so the parser finds the table by its heading and column names, not by line numbers. Revert is one commit.

## Tasks
- [x] 1. Loader: `parse-guide.ts` + `layers` + tests → `pnpm test` green.
- [x] 2. `FIVE_LAYERS` + `assertLayers` + tests.
- [x] 3. `Layers.tsx`: the accordion markup first (all widths), then the desktop staircase, SVG line and callout → layout check.
- [x] 4. Hover and focus (emilkowalski-motion), the accordion fade, reduced motion, both themes.
- [x] 5. Checks at six widths, JS off; screenshots; DESIGN.md, spec status, PROJECT.md status.

## Build notes (2026-12-09)
- **Loader:**
  - `parse-guide.ts` finds the table under the "Layers of Project Context" heading by its "Layer" and "Key files" columns.
  - It keeps the inline-code paths and makes the GitHub anchor.
  - `KitContent.layers` = `{ url, items }`, with exactly 5 items (zod).
  - `assertLayers` (`src/content/layers.ts`) runs in `page.tsx`.
- **Icons:** `chevron-down` (lucide, from the same pinned npm package) was added for the accordion, with its SVG file and credit.
- **No-JS:** desktop shows all five open through `::details-content`. `LayersOpen` (a tiny client leaf) keeps `open` true from 1024, so screen readers hear "expanded", and summaries can't close a layer there. On a phone the accordion is native.
- **Changed in building:**
  - At 1024–1279 the file badges take the label size (13px), so `docs/ONBOARDING.md` fits a column without breaking.
  - The callout text sits on the page margin, with a short accent leader to step 1. Inside an accent rule, it was 14–18px off the margin (taste `off-grid`).
  - Below 1024 the stair line stays as a small picture above the list, and an open layer lights its step. Without it the section was text only (taste `text-only`).
- **Checks:**
  - The layout check gives no findings at 1440, 1280, 1024, 820, 768 and 390.
  - `copy-lint`: 0 FAIL, 1 WARN (`copy-em-dash`, 3 on the page with budget 2; the callout's dash is your copy).
  - No-JS and keyboard checked in Playwright.
  - `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass (66 tests).
- **Open (taste consistency):** these come from the staircase itself, not from a mistake:
  - `top-stagger`: boxes side by side start at different heights, at 1440 and 1024.
  - `container-edges`: text starts on each step's own line, not the container's.
  - `cut-text` (WARN): a name sits on the stair line.
  
  Waivers can't cover them (six findings; taste allows five). Marking the steps as a drawn diagram to skip the checks was refused as hiding from the checker. **Decision needed** (see the summary to the maintainer).
- **Decision (maintainer, 2026-12-09):** "Keep the staircase."
  - At the gate's widths (1440, 390) the staircase gave four findings: `top-stagger` ×1 and `container-edges` ×3.
  - All four are waived in `.taste-skill/waivers.json` (local, git-ignored), with that decision as the reason.
  - The gate was then closed at the maintainer's word: `GATE: DONE`, round 2 of 3.
  - The 26 FAILs still open are all unbuilt work: links to sections not built yet (22), `cta` (no closing section yet), `moment-none` (the dealt moments come with later sections), and `placeholder` / `no-visual` (the before/after outputs still to add).
