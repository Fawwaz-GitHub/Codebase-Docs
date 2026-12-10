# Spec 009: How it works (#how-it-works)
**Status:** Built (2026-12-09); on the page since the kit v0.2.0 bump (2026-12-10), after #templates. H1–H9 approved as recommended ("go with all recommendations"), with the build notes below.
**Goal:** PROJECT.md goal #1 (what the kit is, quickly) · #3 (every fact matches the kit). Covers spec 001's "Three jobs" line.

Numbered 009 because 008 is the template gallery (the request said `008-how-it-works`).

## Build notes (2026-12-09)
- **Kit (H2, H5, H6):** the README Examples table has **Prompt** and **Files written** columns, plus a sentence on what they mean, on the kit branch `selection-explicit-types` (third commit; not pushed: no Claude GitHub App on codebase-docs-kit). The prompts and the phase upgrade's file list are drafts for the maintainer to check there. The upgrade lists the six files the Phase 2 table and the README name for a client handover: `docs/HANDOVER.md`, both runbooks, `SECURITY.md`, `CHANGELOG.md` and `docs/COMPLIANCE.md`.
- **Excerpt rule (H4):** 14 whole lines from the named heading or the top, cut back to a blank line, **not** stopped at the next heading (so the audit's excerpt runs from "The short version" into the first findings). A phone shows the first 8 of them; the "more lines" count is right for each width.
- **Files written:** linked file-name badges from 640 up; on a phone the names are plain mono text (ten 44px links would take a screen), and "See the full example on GitHub" opens them all.
- **Layout:** the excerpt shows whole, never in a scroll pane (the taste checker reads a clipped pane as cut text). From 1024 the principles strip sits at the foot of the section (`margin-top: auto` in the `.wrap` column), so it never moves when the tab changes. The strip has no rule above it (taste: parts are told apart by air, not lines). Two screens from 640 and two on a phone (`--hm: 2`), changed with spec 010: at 768 and 390 the section was more than one screen and grew past it, so the next section's top showed in its last view (taste `neighbour`) once #install followed it. Without JS its stacked panels make it grow past two screens instead of overlapping the next section.
- **Taste checks:** the layout check passes at 1440, 1024, 820, 768 and 390. Open, as on the other sections: `no-visual` (the checker doesn't count the terminal frame as a mock) and `cta` (no closing section yet). The gap above it comes from the gallery's two screens.

## Why
The page says what the kit is and which files you need, but not what happens when you run the skill. The kit's three worked examples show exactly that, one for each of the skill's jobs. This section shows the job, what you'd ask, what the skill does and what it wrote, quoting the real example files instead of describing them.

## What the kit has today (v0.1.0, checked)
- **The three examples have other names than in the request.** The kit README's Examples table maps them to the jobs, in bold:
  | Request | Kit folder | Job (README "Shows" column) |
  |---|---|---|
  | gym-booking-new-project | `examples/fitzone-booking/` | **Set up**: a client project at kickoff, no code yet |
  | taskboard-audit | `examples/taskboard-audit/` | **Audit**: a SaaS repo whose docs contradict the code |
  | clinic-booking-handover | `examples/sunrise-dental/` | **Phase upgrade**: a client project at handover |
- **No prompts.** Nothing in the kit records what the user asked for any example (the audit report mentions "the three problems you noticed", but not the words).
- **No terminal transcripts.** The examples are the finished files only.
- **No list of what each run wrote.** `fitzone-booking` holds only docs. `taskboard-audit` holds the repo that was audited, with its stale docs, plus the one file the skill wrote (`audit_report.md`: "This report is the only new file"). `sunrise-dental` holds the whole repo at handover, so the files the upgrade added can't be told from the ones that were already there.
- **The steps** are in `kit/skills/codebase-docs/SKILL.md`: "Three jobs", Steps 1–3, "Auditing existing docs", "Phase upgrades" and "Delivering".

So the prompt line and the file lists need a source in the kit, or the site would be inventing them. See H2 and H5.

## User stories
- As a **developer new to the kit**, I want to see what I'd type and what I'd get, so I know what running the skill is like before installing it.
- As a **freelancer**, I want to see the handover upgrade on a client project, so I know it covers handover.
- As a **solo SaaS builder** with docs already, I want to see that an audit only writes a report and changes nothing.
- As a **sceptic**, I want the real files one click away.

## Layout
- `section#how-it-works`, plain ground, h2 **"What the skill does"**, then one line of lede (H8), then the taste Tabs **Set up · Audit · Phase upgrade** (in the kit's job order), then the principles strip.
- **Each tab panel**, from 1024, is in two columns:
  - Left (span 5): the prompt (one line in a quote box, mono, labelled "You ask"), then **3–5 steps** as an ordered list.
  - Right (span 7): a `.frame` styled as a terminal. The bar holds the file's path (mono), then a trimmed excerpt of the real file as Markdown text, highlighted like the gallery's Markdown view. Under it: "Files written" with file-name badges (`<Badge tone="file">`, each linked to the file on GitHub), and "See the full example on GitHub" (an `arrow` secondary).
  - Below 1024 the right column goes under the left.
- **The terminal isn't a second `app-frame`.** The hero's window is the page's one app UI (taste: one `app-frame`). This is the gallery's `pre.md` look in a `.frame` with a slim bar: the file shown as text, with no invented `$` command, spinner or prompt line in it.
- **Principles strip**, under the tabs, one row from 1024 (2×2 below, one column at 390): "Reads your repo first · Asks only what the code can't tell it · Never invents facts · Keeps agent files short". Ink text in the small size, the dots as separators; each item has a small lucide icon in `--muted` (H7).
- **Screens:** two at 1440 (`--h: 2`); on a phone it grows. Measured, as for the gallery (one screen below 1024 if the panel is short there).

## Data
All in `src/content/how-it-works.ts`, typed, with the kit text read at build time:
- **Tabs and examples:** from the kit README's Examples table (the bold job name in "Shows" → the tab; the folder → the example). A new example row for a known job needs no site change; an unknown job name fails the build (stop and ask, AGENTS.md).
- **Prompt and files written:** from the kit (H2, H5).
- **Excerpt:** a slice of one real file per example, by rule (H4). The site stores only which file and which heading to start from, never the text.
- **Steps:** site copy that sums up `SKILL.md` (H3). Each step names the `SKILL.md` heading it comes from, and the build fails if that heading is gone.
- **Principles:** the four lines as given. Each names the `SKILL.md` phrase it rests on ("read before you ask", "only what the code can't tell you", "never invent it", "Keep agent-facing files short"), and the build fails if a phrase is gone.
- **Links:** the GitHub tree URL of the example folder and blob URLs of each file at the pinned commit, built like the gallery's.

## Acceptance criteria
- [ ] Heading "What the skill does"; three tabs, Set up, Audit, Phase upgrade, in that order; taste Tabs (keyboard, never timed).
- [ ] Each tab shows the prompt (one line), 3–5 steps, a trimmed excerpt of a real example file, the files written and a link to the full example on GitHub.
- [ ] The excerpt is the kit file's text exactly, lines first to last, with no edits (test: byte for byte against the file's lines). A trimmed tail shows "… N more lines" and links to the file.
- [ ] Nothing in the section is invented: no prompt, output, file name or step that isn't in the kit or traced to `SKILL.md` (tests per the Data list).
- [ ] The principles strip below the tabs, the four lines as given.
- [ ] File names in mono (badges in lists, `code.file` in text); links open the kit at the pinned commit.
- [ ] Without JS: all three panels show stacked (`stackWithoutJs`), each with its tab name as a heading.
- [ ] Motion: the taste tab switch only (the shown panel fades in over 160ms, rising 4px; rests under reduced motion). No typing effect or loop in the terminal: the hero already has the page's one.
- [ ] Taste checks: copy-lint, consistency and the layout check at 1440, 1024, 820, 768 and 390, dark and light, JS on and off; tap-size; perf.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- The README table loses a job, renames a folder, or a file in an excerpt is gone or loses its start heading → the build fails and names it.
- A prompt longer than one line at 1440 → it wraps; the build warns over ~120 characters.
- An excerpt line wider than the frame → it scrolls sideways inside the frame (as in the gallery), never past the wrap.
- Kit text has em dashes and `TODO:` lines (copy-lint WARNs): kit text, kept as is. The `TODO:`s are the point: they show the skill leaving gaps instead of inventing.

## Out of scope
- New outputs, recorded sessions or video. If real transcripts are recorded later, they belong in the kit or in spec 005's transcripts link.
- Deep links per tab (`#how-it-works/audit`). Easy to add later if wanted.
- Rendering whole example files (the gallery does that for templates).

## Open questions (recommendations first)
- **H1. Section id and place.** *Recommend:* `#how-it-works`, after the template gallery and before Install (spec 001's order). Not in the header nav, whose ids are fixed by spec 002, so the heading doesn't need to start with a nav word.
- **H2. Where the prompt comes from.** The kit has none, and making one up here would break "Never invents facts". *Recommend:* the kit adds a **Prompt** column to its README Examples table (one line per example, the words you'd type), in the same unreleased kit change as specs 007 and 008, so it ships in one bump. *Alternatives:* (a) the maintainer writes the three prompts as site copy, shown as "For example" and not as the recorded input; (b) no prompt line until the kit has one.
- **H3. Steps.** *Recommend:* site copy (3–5 short steps per job) summing up `SKILL.md`, each tied to its source heading, which the build checks, as the five layers (spec 006) tie to the guide. Draft:
  - **Set up:** Reads the repo and asks only what the code can't tell it (Step 1) · Picks the files for the project's type and phase (Step 2) · Writes `PROJECT.md` first, then the rest from the real project, with `TODO:` where a fact is unknown (Step 3) · Ends with a summary and what to add next (Delivering).
  - **Audit:** Reads the docs and the code side by side (Auditing) · Checks what's missing, stale, duplicated, bloated or missing the why (Auditing) · Ranks the findings by harm, worst first (Auditing) · Writes the report and changes nothing unless asked (Auditing).
  - **Phase upgrade:** Finds the files the new phase adds (Phase upgrades) · Checks what already exists (Phase upgrades) · Writes the new ones from the real project and updates what the change makes stale (Phase upgrades) · Puts blockers it found, like a broken deploy step, at the top of its summary (Phase upgrades).

  *Alternative:* the `SKILL.md` headings verbatim. That gives three steps for Set up but none for the other two jobs, which are prose there.
- **H4. Which file and how much.** *Recommend:* one file per job, starting at a named heading, up to 14 lines, cut at a blank line or before the next `##`:
  - Set up: `fitzone-booking/PROJECT.md`, from the top (the one line, the context and its `TODO:`s).
  - Audit: `taskboard-audit/audit_report.md`, from "## The short version" (the three causes in a table).
  - Phase upgrade: `sunrise-dental/docs/HANDOVER.md`, from the top ("start here" and the Delivered table).

  The site stores `{ file, from: heading, maxLines }`; the text comes from the kit.
- **H5. "Files written".** *Recommend:* the kit's Examples table also gets a **Files written** column, as it already says for the audit ("the resulting `audit_report.md`"). This matters for the phase upgrade: the folder can't show which of its 15 docs the upgrade added. *Alternative without a kit change:* Set up lists every `.md` in its folder; Audit lists `audit_report.md` (the README links it as the result); Phase upgrade lists the folder's docs headed "The docs at handover", with no claim about which were new.
- **H6. Where the README changes go.** *Recommend:* in the same kit branch as spec 007's `selection.md` and spec 008's examples table (`selection-explicit-types`), so one release and one bump carry the picker, the gallery and this section.
- **H7. Principles strip icons.** *Recommend:* one lucide icon each (search, message-circle-question, shield-check, scissors) in `--muted`, as on the #why cards. *Alternative:* text only.
- **H8. Lede.** *Recommend:* "Three jobs, each shown on one of the kit's fictional example projects." (11 words; names the examples as fictional, as PROJECT.md requires).
- **H9. The dealt `word-highlight` moment** still needs its own section (DESIGN.md). The principles would fit it in words, but the request puts them in a strip under the tabs. *Recommend:* keep them as a strip here and leave the moment to a later section.

---

## Plan
- **Approach:** `parse-examples-table.ts` (README Examples table: job, folder, prompt, files written), `how-it-works.ts` (tabs, steps with sources, principles with sources, excerpt slicer), a server `HowItWorks.tsx` using the existing Tabs, Badge, Button and `markdownViewHtml`; CSS in `globals.css` under "how it works (spec 009)".
- **Kit change (H2, H5, H6):** two columns in the README Examples table and a CHANGELOG line, on the kit branch. I can't push it (no Claude GitHub App on codebase-docs-kit): the patch goes to the maintainer as before.
- **Tests:** excerpt equals the file's lines byte for byte; tabs follow the README rows; steps' headings and principles' phrases exist in `SKILL.md`; files written exist in the example; links point at the pinned commit; a missing file, heading or job fails the build; a new example row for a known job appears with no site change.
- **Preview:** `KIT_DIR` on the kit branch, mounted only for the preview, as for 007 and 008; it goes on the page at the bump.
- **Risks:** the section's height against two screens (measured); kit text WARNs in copy-lint (accepted as kit text).

## Tasks
- [x] K-1. Kit README Examples table: Prompt and Files written columns; CHANGELOG (kit branch).
- [x] 1. Loader: the README Examples table with the new columns; drift errors; tests.
- [x] 2. `how-it-works.ts`: tabs, steps and principles with source checks, excerpt slicer; tests (byte for byte).
- [x] 3. `HowItWorks.tsx` + CSS: tabs, two columns, terminal frame, files, strip; JS off.
- [x] 4. Motion (emilkowalski-motion, inside the taste rules) and the taste checks at five widths, both themes.
- [x] 5. DESIGN.md, ARCHITECTURE.md, spec 001.
- [ ] 6. At the kit bump: mount `<HowItWorks {...howItWorksData(kitContent)} />` in `page.tsx` after the gallery; run the tests on the real columns; PROJECT.md status.
