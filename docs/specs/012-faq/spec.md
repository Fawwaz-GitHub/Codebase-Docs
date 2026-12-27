# Spec 012: FAQ (#faq)
**Status:** Built (2026-12-09), on the page after #install (first after #tools, until Install was mounted). F1–F8: all recommendations (maintainer, 2026-12-09). The nine answers were checked against the kit by the maintainer (2026-12-15) and carry that date as `verified`; the four checks were settled then ("It shouldn't." for the overwrite answer, the privacy and license answers kept, "runs in Claude" holds for kit v0.2.0).
**Goal:** PROJECT.md goal #1 (understand the kit before installing) and #3 (every fact matches the kit)

Numbered 012: 011 is the tools section (`#tools`).

## Why
Spec 001 lists a FAQ: the questions people ask before installing. The header already links "FAQ" to `#faq` (spec 002), and that link goes nowhere today: it's one of the gate's open `links` FAILs. Each answer has to be short and right. Nine wrong-but-plausible answers would undo the accuracy the rest of the page works for.

## What the kit says (v0.1.0, checked)
The answers are drafted from these, never from memory:

| Question | Where the kit says it |
|---|---|
| Isn't this just a README? | guide §1 (what agents get wrong, and the file that prevents it), §8 `README.md` ("the front door", for humans) |
| Won't long docs waste my agent's context? | guide §3 ("Short beats complete … every extra line costs tokens"), §13.5; `SKILL.md` ("Keep agent-facing files short": `AGENTS.md` under ~150 lines, `PROJECT.md` one page, detail in `docs/`) |
| Do I need all these files? | guide §3 (the golden rule's three triggers), Quick Start; `SKILL.md` step 2 |
| Does it work without Claude? | `README.md` "Not using Claude?"; kit `PROJECT.md` goal 2 |
| Will it overwrite my existing docs? | `SKILL.md` step 3, "Respect what exists"; guide §13.10 (review every line) |
| Is my code sent anywhere? | `SECURITY.md` ("runs no code of its own"); kit `PROJECT.md` non-goals (no hosted service, API or CLI) |
| How do I keep docs from going stale? | guide §3 (docs change in the same PR), §14 maintenance checklist; `SKILL.md` "Auditing existing docs" |
| Can I use it for client projects? | `README.md` (client work, the examples); guide §7.3, §10 `HANDOVER.md`, §13.9 (no real client data) |
| What's the license? | `LICENSE` (MIT, © 2026 Fawwaz); `README.md` License |

## User stories
- As a **developer**, I want my doubts answered in one line each, so I can decide to install without reading the guide.
- As a **freelancer**, I want to know it's fine for client work and keeps client data out, so I can use it on paid projects.
- As a **search engine or AI assistant**, I want the same questions as FAQPage data, so the answers are quoted correctly.

## Draft answers
These live in the data file. Rendered file names are mono. A **TODO** is for you to check; it sits in the data's `check` field and never shows on the page.

1. **Isn't this just a README?**
   No. A README is the front door for people: what the project is and how to run it. Agents also need the why, the non-goals and the rules, so the kit adds `PROJECT.md` and `AGENTS.md` and links them from the README.
2. **Won't long docs waste my agent's context?**
   They would, so the kit keeps them short. `AGENTS.md` stays under about 150 lines and `PROJECT.md` fits on one page, with the detail in `docs/` and linked. Every line an agent loads each session has to earn its place.
3. **Do I need all these files?**
   No. Start with `PROJECT.md` and `AGENTS.md`, plus a `CLAUDE.md` that points to it if you use Claude. Add the rest only when a trigger fires: a mistake made twice, a decision that's expensive to reverse, or something that can break, cost money or leak data.
4. **Does it work without Claude?**
   Partly. The skill runs in Claude, but the templates and the guide are plain Markdown for any AI tool. Copy the templates, start with `PROJECT.md` then `AGENTS.md`, and point your tool's own file at `AGENTS.md`.
   - **TODO:** v0.1.0 says Claude Code only. The kit change waiting on the bump adds the Claude app. Check "runs in Claude" is right for the release this goes out with.
5. **Will it overwrite my existing docs?**
   No. The skill tells Claude to edit and extend your files and keep your voice. If it merges duplicated agent rules into `AGENTS.md` and turns the others into pointers, it says so, so review the diff as you would any agent change.
   - **TODO:** this is what the skill instructs, not a guarantee. Is "No." too strong? An alternative is "It shouldn't."
6. **Is my code sent anywhere?**
   The kit sends nothing: it's Markdown and a skill, with no server, API or tracking. The skill runs in your own Claude session, which reads your repo as it does for any task, under your Claude plan's terms.
   - **TODO:** the second sentence is about Claude, not the kit. Check the wording, and whether to link Anthropic's privacy page (a third-party link, but no request).
7. **How do I keep docs from going stale?**
   Change a doc in the same pull request as the code it describes. Once a month, spend 15 minutes checking that `PROJECT.md` is still true and `AGENTS.md` commands still run. Or ask the skill for an audit: it checks the docs against the code and lists what's missing or stale.
8. **Can I use it for client projects?**
   Yes: client work is one of the project types it's written for. The guide has a client-project layout and `HANDOVER.md` for handover, and two of the three examples are fictional client projects. Keep real client data out of the docs; use placeholders.
9. **What's the license?**
   MIT. You can use, change and share the kit, in commercial and client work too, as long as copies of the kit keep its license notice.
   - **TODO:** confirm you don't want to say anything about docs written from the templates (my reading: MIT asks for the notice in copies of the kit, not in your filled-in docs; that's legal advice I shouldn't give, so the answer stays silent on it).

## Layout
The taste `faq` recipe (`sections-library.md`), on a plain ground:

- **From 1024:** the page's split.
  - Left (span 5): the h2, one grey line "Not answered here? Ask on GitHub." and a `.link` "Open an issue" → the kit repo's issues (its `repoUrl` + `/issues`, from the loader). Issues are the kit's one way in (CONTRIBUTING).
  - Right (span 7): `.faq`, nine rows. Each is a native `<details>` with the question in `<summary>` (an `h3` inside), the answer under it, and a 1px rule closing the row.
- **Below 1024:** one column, the heading first.
- **Open or closed:** see F1. The recommendation is open from 1024 and an accordion below 1024.
- **Height:** two screens at 1440 (`--h: 2`; nine rows of about 160px). At 1024×768, 820 and 768 it's measured at build. On a phone (`--hm`) with the accordion, the nine closed questions plus the heading fit about one screen, and it grows when a row is opened.
- **File names** in answers are `code.file` (mono), as everywhere.
- **Motion** (emilkowalski-motion, inside the taste rules):
  - Below 1024 the chevron turns 180° over 160ms (`--ease`).
  - An opened answer fades in over 160ms, rising 4px (the `how-in` keyframes reused).
  - Nothing animates height.
  - Everything rests under reduced motion.
  - From 1024 nothing moves but the link's underline.

## Data
`src/content/faq.ts`, typed, in page order:

```ts
export interface FaqEntry {
  id: string;                 // "readme", "context", … (row ids: #faq-readme)
  question: string;           // ≤ 60 characters (taste copy)
  answer: string;             // ≤ 3 sentences, ≤ 50 words; file names in `backticks`
  sources: KitSource[];       // where the kit says it: { path: "SKILL.md" | "guide/…", anchor? }
  check?: string;             // the TODO for the maintainer; never rendered
  verified: false | string;   // "YYYY-MM-DD" once you've checked it
}
```

The build checks:
- every `source.path` exists in `kit/`, and every `anchor` is a heading there (`githubAnchor`);
- every backticked name in an answer is a file the kit places (`kitPlaces`) or a known tool file from `fileGuide.pointers`;
- the license answer contains the kit's license (`kit.license`, read from `LICENSE`);
- each answer has ≤ 3 sentences and ≤ 50 words, and each question is ≤ 60 characters;
- ids are unique.

Every entry with `verified: false` or a `check` is listed as a build warning, as `#tools` does.

**JSON-LD:** one `<script type="application/ld+json">` in the section, built from the same entries:

```json
{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"…","acceptedAnswer":{"@type":"Answer","text":"…"}}]}
```

The answer text in the JSON-LD has its backticks removed, so it says exactly what the page shows. `<` is escaped.

## Acceptance criteria
- [x] `section#faq` with an h2 that starts with "FAQ" (the nav word, `nav-labels`) and names a noun. The header's FAQ link lands on it.
- [x] Nine native `<details>`/`<summary>` rows, in the order above. They work with the keyboard and without JS.
- [x] Questions and answers come from `src/content/faq.ts` only. Each answer is ≤ 3 sentences and ≤ 50 words; the build fails otherwise.
- [x] Each answer cites kit sources the build checks. File names render in mono.
- [x] No TODO text on the page. Unchecked entries are listed by the build.
- [x] FAQPage JSON-LD from the same data: nine Questions whose text matches the page, valid JSON.
- [x] Open and closed behaviour as F1 decides, with no height animation; it rests under reduced motion.
- [x] Sizes: two screens at 1440. At 1024, 820 and 768 it fits whole screens (measured). On a phone it is at least one screen and grows.
- [x] Taste checks:
  - copy-lint, consistency and the layout check at 1440, 1024, 820, 768 and 390;
  - dark and light, JS on and off;
  - the gate.
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- **The kit renames or moves a file an answer names:** the build fails with the answer's id.
- **The license changes:** the build fails until the answer is rewritten.
- **A row opened by a `#faq-<id>` link:** a small client leaf opens the `<details>` the hash names (and only below 1024, where rows are closed).
- **Find in page (Ctrl+F) on a closed row:** Chromium opens `<details>` for a match (`hidden="until-found"` behaviour for details). Other browsers miss it, so the row stays closed there.
- **Answers longer than one screen on a phone:** can't happen at ≤ 50 words.

## Out of scope
- A search box, categories, "Was this helpful?" or any feedback form (a backend, a non-goal).
- Questions the kit's docs don't answer. A new question needs a kit source first.
- Linking each answer to its kit source on the page (taste: answers start with the answer and stay short). The sources live in the data and the build.

## Open questions (recommendations first)
- **F1. Accordion vs the taste rule.** The taste skill says FAQs show every answer open, never an accordion (`system.md`, `motion.md`, the `faq` recipe), and spec 001 says the same. You asked for an accordion. Taste's `.faq` already takes native `<details>`, but `system.css` forces it open: the summary can't close it.
  - *Recommend:* native `<details>` everywhere, all open from 1024 as taste sets it, and a real accordion below 1024, all closed. That's the same deal as the five layers (spec 006, L5): the markup is yours, desktop keeps taste's open rule, and a phone gets nine questions on one screen instead of about three screens of answers. It needs page CSS to undo `pointer-events: none` and `::details-content` below 1024, recorded in DESIGN.md as a decision. Spec 001's FAQ line changes to match.
  - *Alternatives:* (b) a true accordion at every width, all closed, which overrides taste on desktop too and risks the checker's `hidden-content`; (c) taste as-is, every answer open everywhere, still native `<details>` but no accordion.
- **F2. The heading.** It must start with "FAQ" and name something (`copy-headings`). *Recommend: "FAQ about the kit".* Alternatives: "FAQ: before you install the kit", or "FAQ" alone, which copy-lint likely FAILs.
- **F3. Nine questions.** The taste recipe says 5 to 8. *Recommend: keep your nine;* it's a recipe guideline, not a check I know of. If a check FAILs, merge "Is my code sent anywhere?" into "Does it work without Claude?".
- **F4. Left column.** *Recommend:* the grey line "Not answered here? Ask on GitHub." and the `.link` "Open an issue" to the kit's issues. CONTRIBUTING sends reports and suggestions there, so a question fits. Alternative: no link.
- **F5. Placement.** Spec 001 puts the FAQ after Install and before the close. Install waits for the kit bump. *Recommend: mount it now, after #tools.* It needs no new kit content, and it fixes the header's dead FAQ link. At the bump it moves after Install.
- **F6. Answer 4 wording** ("runs in Claude" vs "runs in Claude Code"). *Recommend:* "runs in Claude" now, matching #tools, with the TODO above until the bump.
- **F7. TODOs at launch.** *Recommend: warn, like #tools (T6).* Alternative: fail the build when `CI` is set and any entry is unverified, so nothing unchecked ships to production.
- **F8. JSON-LD location.** *Recommend: inside the section,* so it travels with the data. Google reads it anywhere on the page. Alternative: in `<head>` via the page's metadata.

---

## Plan
- **Approach:**
  - Data and checks first.
  - Then the section: the taste `.faq` markup with `<details>`, the F1 CSS, and the JSON-LD.
  - Then the hash-opening leaf (below 1024 only).
- **Files/modules:**
  - `src/content/faq.ts` (+ test)
  - `src/components/sections/Faq.tsx`
  - `src/components/sections/FaqHash.tsx` (a `"use client"` leaf, a few lines)
  - the `globals.css` "faq (spec 012)" block
  - `page.tsx`: mounted after #tools (F5)
- **Data / API changes:** none in the loader. The checks use `kitPlaces`, `fileGuide.pointers`, `kit.license` and the kit's files on disk.
- **Tests:**
  - every entry passes against the real kit;
  - a kit copy with a renamed template fails;
  - an over-long answer fails;
  - a missing source fails;
  - the license check;
  - markup: one h2, nine `<details>`, no "TODO" in the HTML, valid JSON-LD with nine Questions matching the visible text.
- **Docs:** a DESIGN.md "FAQ" paragraph (with the F1 decision), spec 001's FAQ line, the PROJECT.md status.
- **Risks & rollback:**
  - F1's page CSS against `system.css`, the same pattern as spec 006.
  - Rollback: unmount `<Faq/>`.

## Build notes (2026-12-09)
- **Not taste's `.faq`:** `system.js` opens every `.faq` `<details>` for good and blocks its summary, so an accordion can't live there. The list is `.faq-list`, and globals.css gives it the same look as system.css's `.faq`. From 1024 every answer shows through `::details-content`, and `FaqOpen` keeps `open` true. The summary is made inert only under `@supports selector(::details-content)`, so a browser without it and without JS keeps a working `<details>`.
- **Loader:** `docs` lists the kit's prose docs (`KIT_DOCS`) with their URL and headings. The FAQ's sources name a file and a heading, not an anchor.
- **Copy:** copy-lint WARNed on "X, not Y" frames. Answer 5 dropped ", not replace them" and answer 6 now opens "The kit sends nothing:". Both are updated in the draft answers above.
- **Layout:**
  - From 1280 the list starts at column 7, on the hero's lines (checker `split-pair`, SR-8). At 1024–1279 the heading stacks over the list (one row: the h2 left, the line and link right), with closer rows.
  - Phones and tablets: one screen closed (`--h: 1`, `--hm: 1`), closer rows under 640.
  - Measured:

    | Size | Section | List ends at |
    |---|---|---|
    | 1440 | 1800 | 1531 |
    | 1024×768 | 1536 | 1458 |
    | 820 | 1180 | 812 |
    | 768 | 1024 | 811 |
    | 390 | 844 | 746 |
- **Checks:**
  - Layout check: no findings for #faq at the five sizes.
  - Dark, light, no-JS and reduced motion looked at. Under reduced motion there's no fade and the chevron is instant.
  - Consistency, open for #faq:
    - `section-height` below 1024: the checker opens every answer and SR-2 says nothing may change height after load. That's F1's cost, the same FAIL the five layers' accordion has.
    - At 390 the FAQ also starts 133px off the screen grid, because #layers is 977px tall on a phone (from before this spec).
    - `text-only` and `cta`: #faq is the last section for now. The checker keeps a lone FAQ at WARN unless it's the closing section, so both clear when the close section follows it.
    - The questions join the existing `copy-headings` FAIL: the checker counts any `h3` outside a card, including taste's own FAQ recipe.
    - The `copy-length` WARN (212 words a screen) is the nine answers you chose.
  - Gate: `GATE: DONE` ("Record it as done, leave the rest for later sections"), 30 open FAILs.
    - The header's FAQ link now lands, so the dead links went from 22 to 21.
    - `section-gaps` at 390 (#why / #before-after) appeared because one more gap moved the median. It's not the FAQ's spacing.

## Tasks
- [x] 1. Answers to F1–F8, and your pass over the TODOs.
- [x] 2. `faq.ts` with the nine entries and their sources; the checks and their tests.
- [x] 3. `Faq.tsx`: the split, the rows, the issues link, the JSON-LD; markup tests.
- [x] 4. F1's CSS and motion (emilkowalski-motion); the hash leaf.
- [x] 5. Taste checks at five sizes, dark and light, JS on and off; the gate; screenshots.
- [x] 6. DESIGN.md, spec 001, PROJECT.md status.
