# Spec 010: Install (#install)
**Status:** Built (2026-12-09); on the page since the kit v0.2.0 bump (2026-12-10), after #tools. I1–I10 approved as recommended ("go with all recommendations"), with the build notes below.
**Goal:** PROJECT.md goal #2 (copy the install command in one click) · #3 (every fact matches the kit). This replaces spec 001's "Install" line.

Numbered 010 because 009 is how it works (the request said `009-install`).

## Build notes (2026-12-09)
- **Kit (I1, I3, I4, I8):** a fourth commit on the kit branch `selection-explicit-types` (not pushed: no Claude GitHub App on codebase-docs-kit) has:
  - `.github/workflows/release.yml`: on a published release it zips `skills/codebase-docs/` into `codebase-docs.skill` (unzipped into `~/.claude/skills/` it gives `codebase-docs/`) and attaches it with `gh release upload`;
  - the README Quickstart's new Option A, "download the skill": three numbered steps (download, unzip, ask), each command in a code block. The plugin is Option B, without "recommended"; the folder copy is Option C;
  - a "## Claude app" sentence, "if your plan or organisation allows custom skills" (**the maintainer should check that wording**);
  - the pointer line in "Not using Claude?", naming `.cursorrules`, `.github/copilot-instructions.md` and the `CLAUDE.md` template;
  - "## Your first 5 minutes": the four files, a line each;
  - a CHANGELOG line.

  The patch for all four kit commits: `kit-selection-explicit-types.patch` in the session scratchpad.
- **Release lookup:** the tag is `v` + `plugin.json`'s version, which the kit releases under. v0.1.0 has no asset, so building against it fails, as designed. The pinned kit's README has no download option yet, so today nothing is looked up and the build doesn't touch the network.
- **Preview:** `KIT_DIR` and a `KIT_SKILL_RELEASE` JSON file (local only; refused in CI and on Vercel) built the section from the kit branch for the checks.
- **Copy changes made by the layout:**
  - The lede is dropped. Without it, the h2, the tab names and the visible Copy buttons say the same, and the section fits one screen at 1024×768.
  - The ask step's note ("It reads the repo, asks…") isn't shown: #how-it-works, just above, shows exactly that.
  - The step labels and the plugin line ("Or install as a plugin (updates with `/plugin`)") are the kit's words. The site adds only "Or" and the button label "Download the skill".
- **Layout:**
  - From 1024 the tabs sit on the h2's line and each step's words sit beside its command (6/6: the taste `container-edges` check refuses a box over half the container that isn't on its lines), top-aligned (SR-8).
  - "Your first 5 minutes" follows the panel instead of being pinned to the foot. Pinned, the one-sentence Claude app tab left a hole above it.
  - Short laptop screens (≤820px tall) set the steps closer. One screen at 1440, 1024, 820 and 768 in every tab; two on a phone (`--hm: 2`).
- **CodeBlock:**
  - The taste `.card` padding beat Tailwind's `p-0`, so the block has its own rules on `.card.codeblock`.
  - Without a title it's one row, the command and Copy.
  - From 640 commands never wrap. On a phone they wrap (a line scrolled out of view reads as cut text) and Copy sits under them.
  - The prompt and the pointer file wrap at every width.
- **Also fixed on #how-it-works:**
  - Two screens on tablets and phones: it grew past one screen there, so #install's top showed in its last view.
  - Without JS its stacked panels now make it grow instead of overlapping the next section (from 1280 a taste section's height is fixed).
- **Checks (preview build, kit branch):**
  - The layout check: no findings for #install at 1440, 1024, 820, 768 and 390. The one finding, at 1440, is `sparse` on #picker, which existed before this change.
  - Consistency: #install's one FAIL is `no-visual`, open as on the other frame-based sections. Its WARNs are `section-gaps` (after the two-screen #how-it-works) and `copy-length` (136 words a screen, the kit's own sentences).
  - The copy buttons copy the kit's text exactly (checked in Chromium). The tabs work by keyboard, and the panel rests under reduced motion.
  - The live page's gate: `GATE: DONE`, the same 26 open FAILs as before (sections not built yet).

## Why
The header and the hero both send people to `#install`, but there's no section there yet, so the taste checker reports those links as broken. A visitor who is ready to try the kit needs to see the steps for their tool and copy each command in one click.

## What the kit has today (v0.1.0, checked 2026-12-09)
- **There's no `codebase-docs.skill` file.** The v0.1.0 GitHub release has **no assets** (`gh api …/releases`: `"assets": []`). The kit has no release workflow (`kit/.github/` holds only issue forms) and no script that packages the skill.
- **The README installs the skill in a different way.** Its "Quickstart (Claude Code)" offers:
  - **Option A**, install as a plugin. This is the recommended route: `/plugin marketplace add Fawwaz-GitHub/codebase-docs-kit`, then `/plugin install codebase-docs@codebase-docs-kit`.
  - **Option B**, copy the skill folder: `git clone …`, then `cp -r codebase-docs-kit/skills/codebase-docs ~/.claude/skills/`.

  It never mentions `unzip`, a `.skill` file or the Claude app.
- **The prompt** in the README is *"Use the codebase-docs skill to set up the docs for this repo."* The request drops the word "the" before "docs".
- **"Not using Claude?"** in the README says: copy the templates from `skills/codebase-docs/templates/`, "Start with `PROJECT.md`, then `AGENTS.md`."
- **Pointer files:** the guide (line 628) and `file-guide.md` name `CLAUDE.md`, `.cursorrules` / `.cursor/rules/`, `.github/copilot-instructions.md` and `GEMINI.md` as files that "point to" `AGENTS.md`. The full path of the Copilot file is `.github/copilot-instructions.md`.
- **The time it takes:** the kit's PROJECT.md says someone can install the skill and set up a repo's docs "in **under 5 minutes**". The kit doesn't say "2 minutes" anywhere.

So, as asked, the Claude Code steps and the Claude app line describe an install path that the kit doesn't have yet. AGENTS.md says to stop and ask when a request conflicts with "every fact matches the kit". The questions are I1–I3.

## User stories
- As a **developer using Claude Code**, I want three steps and a copy button on each command, so I'm running the skill within two minutes.
- As a **Claude app user**, I want to know whether I can add the skill at all, and how.
- As a **Cursor or Copilot user**, I want to know which two templates to take and how to point my tool at `AGENTS.md`.
- As **anyone who has just installed it**, I want a short list of what to write first.

## Layout (from the request; changes only where an open question says so)
- `section#install`, plain ground, `--h: 1`. Then:
  - the h2 (see I7), one line of lede (I9) and the taste Tabs **Claude Code · Claude app · Any other tool**;
  - below the tabs, **"Your first 5 minutes"**: an ordered checklist.
- **The Claude Code panel** has three numbered steps (mono numerals in a `--r-sm` square, as in #how-it-works):
  1. **Download** `codebase-docs.skill`: the `arrow` primary button "Download the skill", linking to the release asset. Beside it in mono: the version and size, read from the release (I1).
  2. **Unzip it into** `~/.claude/skills/`: a `<CodeBlock>` with `unzip codebase-docs.skill -d ~/.claude/skills/`, plus the README's note that "for one project only" it goes into that project's `.claude/skills/`.
  3. **Try it:** a `<CodeBlock>` titled "Prompt" with the kit's prompt.
- **The Claude app panel** has one short paragraph and the same download button (the `arrow` secondary here, so each screen shows only one primary). The wording comes from the kit (I4).
- **The Any other tool panel:**
  1. Copy `PROJECT.md` and `AGENTS.md` from the template gallery. Both are file-name badges linking to `#templates/PROJECT.md` and `#templates/AGENTS.md` (`templateHref`).
  2. Point your tool's own file to `AGENTS.md`. The file names (`.cursorrules`, `.github/copilot-instructions.md`) are in mono. A `<CodeBlock>` shows the pointer line from the kit's `CLAUDE.md` template, if the kit has one (I5).
- **"Your first 5 minutes":** four rows, each a file-name badge linking to its template, plus one line:
  `PROJECT.md` → `AGENTS.md` → `CLAUDE.md` (a pointer) → `DESIGN.md` (if you have a UI).
  - From 1024 the rows are four across with a thin arrow between them. Below 1024 they're stacked.
  - It's an ordered list, not checkboxes: nothing is stored (I8).
- **Widths:**
  - From 1024 a panel is two halves: the steps on the left (span 6) and the code blocks on the right (span 6), each command beside its step.
  - Below 1024 each code block comes under its step.
  - On a phone, a code block scrolls sideways and never wraps (as CodeBlock already does).
- **Without JS:** the three panels show stacked (`stackWithoutJs`), each with its tab name as a heading.
- **Motion:** the taste tab switch only (the shown panel fades in over 160ms and rises 4px; it rests under reduced motion). The copy button gets the CopyButton's existing "Copied" state. Nothing else moves.

## Data
- **New `src/content/kit/parse-install.ts`.** It reads the README's install section(s) into `{ prompt, steps: [{ text, code? }], otherTools, checklist? }` with mdast, the same way `parse-runs.ts` reads the Examples table. Each command shown comes from a code block in the README, so nothing is retyped.
- **New `scripts/` step: release lookup.** At build time, `pnpm content` asks the GitHub API for the release and its `codebase-docs.skill` asset (`browser_download_url`, `size`, `tag_name`) and writes them into `kit.json`.
  - It uses `GITHUB_TOKEN` when set.
  - It needs no network beyond `api.github.com`, which the star count already uses.
  - If the release or asset is missing, or the request fails, **the build fails** and says which one. AGENTS.md: never fall back to stale or empty content.
- **Tests:**
  - parse-install against the real README and against fixtures (a section renamed, a command gone, the prompt changed);
  - the release lookup with a fake fetch (found, no asset, 404, timeout, tag mismatch);
  - the section's markup: tabs, hrefs, the copy text equal to the kit's, and one `h2`.

## Acceptance criteria
- [x] `section#install` exists, so the header's and hero's `#install` links resolve (since the kit v0.2.0 bump; checked at 1440 and 390, 2026-12-10) (the checker's broken-link FAIL for `#install` is gone).
- [x] Every command, the prompt, file names and the Claude app wording come from `kit/` or the release API at build time, never typed into a component.
- [x] The download button points at the real asset of the release that matches the pinned submodule (I1). If it's missing, the build fails.
- [x] Each command is a `<CodeBlock>` with a working copy button. What it copies equals the kit's text exactly (a test checks this).
- [x] The template links go to `#templates/<file>` and open that template in the gallery.
- [x] File names are in mono (badges in lists, `code.file` in running text).
- [x] Without JS all three panels show. With JS the tabs work by keyboard (taste Tabs).
- [x] One screen at 1440, 1024 and 768. At most two phone screens at 390 in every tab.
- [x] Taste checks:
  - copy-lint, consistency, and the layout check at 1440, 1024, 820, 768 and 390;
  - dark and light, JS on and off.
- [ ] tap-size at 320 and perf, run by the gate with the section on the page (at the kit bump).
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- The README's install text changes shape (heading renamed, a code block gone): the build fails and names the change.
- A release has no `codebase-docs.skill` asset, or the submodule isn't on a tag: the build fails.
- GitHub rate-limits an unauthenticated build: CI and Vercel set `GITHUB_TOKEN`, and the error message says so.
- A long command on a phone scrolls inside its block. A tap on Copy still copies the whole command.
- Windows users: `unzip` and `~` don't exist in cmd or PowerShell. The kit decides whether to show a second command (I6). The site shows only what the kit says.

## Out of scope
- Detecting the visitor's tool or OS to choose a tab (the first tab is always Claude Code).
- Saving the checklist's progress (no cookies or storage; PROJECT.md non-goals).
- Download counts (made-up social proof unless real, and the release API's count isn't shown).
- Packaging the `.skill` file. That's a kit release step (I1).

## Open questions (recommendations first)
- **I1. The `.skill` file doesn't exist yet.** *Recommend:* the kit adds it in the same unreleased change as specs 007–009 (branch `selection-explicit-types`), in three parts:
  - a `.github/workflows/release.yml` that zips `skills/codebase-docs/` into `codebase-docs.skill` and attaches it to each release;
  - a README section on how to unzip it;
  - a CHANGELOG line.

  The site then looks up the asset of the release **whose tag is the pinned submodule's** (v0.2.0 after the bump), not "latest", so the file people download always matches what the site describes. *Alternatives:*
  - (a) "latest" as you wrote. It's simpler, but between a kit release and our bump the site could offer a newer skill than the one it describes.
  - (b) GitHub's stable `releases/latest/download/codebase-docs.skill` URL, with no build-time lookup. It needs no API, but nothing checks that the file exists.

  I can draft the workflow and the README text in the local kit clone for you to check, as I did for 007–009.
- **I2. The plugin install.** The kit README calls the plugin "recommended (updates with `/plugin`)", and spec 001 said to show it. The request's Claude Code tab replaces it with the download and unzip. *Recommend:* keep the three steps as the tab's main path, as asked, and add one line under them: "Or install it as a plugin, so it updates itself", with the README's two `/plugin` commands in a `<CodeBlock>`. Then the site doesn't hide the kit's recommended route. *Alternative:* the download path only. In that case the kit README should change its "recommended" too, or the site and the kit disagree.
- **I3. Where the steps' words come from.** *Recommend:* the kit README's Quickstart gains the download → unzip → prompt steps (I1), and the site parses them. The prompt is the kit's exact text: "…set up **the** docs for this repo." *Alternative:* the step labels are site copy and only the commands come from the kit.
- **I4. The Claude app line.** The kit says nothing about the Claude app, and I can't check from here which plans or organisation settings allow uploading a skill. *Recommend:* the kit README adds one sentence on it (a "Claude app" line next to "Not using Claude?"), and the site quotes it. Until then, the panel ships with your wording, marked `TODO: verify` in the spec and in a code comment. *Alternative:* leave out the Claude app tab until the kit covers it (two tabs).
- **I5. The pointer line for other tools.** *Recommend:* show the first line of the kit's `CLAUDE.md` template (the line that points to `AGENTS.md`) as the example pointer, read from the template, plus the two file names. Use `.github/copilot-instructions.md` (the kit's full path), not `copilot-instructions.md`. *Alternative:* file names only, with no code block.
- **I6. Windows.** *Recommend:* show only the kit's command. If the kit wants a Windows line (for example `tar -xf codebase-docs.skill -C %USERPROFILE%\.claude\skills`), it goes in the README first.
- **I7. The heading.** There are two problems with "Get started in 2 minutes":
  - Spec 002 makes the section ids contracts, and the taste `nav-labels` check wants the heading to **start with "Install"**, the nav word.
  - "2 minutes" is a figure the kit doesn't make. The kit says "under 5 minutes" from install to filled-in docs.

  *Recommend:* **"Install the skill in 2 minutes"**. It starts with the nav word, keeps your figure as your own claim about the install alone, and leaves the kit's "5 minutes" for the checklist below. *Alternatives:* "Install: get started in 2 minutes", or "Install the skill" with no figure.
- **I8. The checklist.** *Recommend:* a plain ordered list of four linked file-name badges, each with one line: why it comes in that order, quoting the kit ("Start with `PROJECT.md`, then `AGENTS.md`") and the guide's pointer rule. There are no tick boxes, because ticks with nothing behind them would be forgotten on reload. *Alternative:* native checkboxes that aren't saved.
- **I9. Lede.** *Recommend:* "Pick your tool. Every command has a copy button." (9 words.)
- **I10. Release timing.** *Recommend:* like 007–009, build it now and mount it at the kit bump, so the download button never points at a file that doesn't exist. Until then the hero's and header's `#install` links stay broken, as today. *Alternative:* mount it now with only the Any other tool tab and the plugin commands (both real in v0.1.0), and add the download at the bump.

---

## Plan
- **Approach:**
  - The kit work comes first (I1, I3, I4), drafted in the local kit clone for the maintainer.
  - Then the parser and the release lookup in `src/content/`, tested against the drafted README with `KIT_DIR` (local only).
  - Then the section, built from the taste Tabs and the existing `CodeBlock`, `Button` and `Badge`.
- **Files/modules:**
  - `src/content/kit/parse-install.ts` (new)
  - `src/content/kit/release.ts` (new; modelled on `github.ts`, but it throws instead of hiding)
  - `schema.ts`, `load.ts`, `scripts/build-content.ts`
  - `src/content/install.ts` (view data)
  - `src/components/sections/Install.tsx`
  - the `globals.css` "install (spec 010)" block
  - tests next to each
- **Docs:** the DESIGN.md "Install" paragraph, ARCHITECTURE.md (the release lookup), and spec 001's Install line pointing here.
- **Risks & rollback:**
  - A build now depends on the GitHub API. That's the same host as the star count, but it fails instead of hiding.
  - Rollback: unmount `<Install/>` from `page.tsx`.

## Tasks
- [x] 1. Answers to I1–I10.
- [x] 2. Kit drafts (release workflow, README Quickstart, Claude app line) in the local kit clone; patch file for the maintainer.
- [x] 3. `parse-install.ts` + tests (real README via `KIT_DIR`, fixtures).
- [x] 4. `release.ts` + tests (fake fetch); wired into `pnpm content`, failing the build when the asset is missing.
- [x] 5. `Install.tsx` + CSS; tabs, code blocks, checklist; markup tests.
- [x] 6. Taste checks at five widths, dark/light, JS on/off; gate run; screenshots.
- [x] 7. DESIGN.md, ARCHITECTURE.md, spec 001; status "ready for the kit bump".
