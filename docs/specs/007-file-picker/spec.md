# Spec 007: File picker (#picker)
**Status:** Draft: waiting for the maintainer's answers to K1–K10 below
**Goal:** PROJECT.md goal #1 (what the kit gives you) · #3 (every fact matches the kit)

Numbered 007 because 006 is the five layers (the request said 006-file-picker). The plan is in `plan.md` and the tasks in `tasks.md`.

## Why
"Which files do I need?" is the first question every visitor has, and the kit answers it in `selection.md`: by project type and phase. The picker turns that table into an answer for one project, a checklist to paste into an issue, and a link to share.

## Can `selection.md` drive it? Mostly, but not for what the tests need
The loader already parses `selection.md` into rows (files, "When", notes, and per-type cells for phase 2). The structure is reliable. **The per-type rules are not, in three places**, because the kit writes them as prose:

| Row | What the kit says | What the picker needs |
|---|---|---|
| `DESIGN.md` (phase 0) | When: "Once there's a UI". Notes: "Skip for libraries/CLIs without rich output." | Library → skip, others → add when. **Your test "Library + Start has no DESIGN.md" rests on this note.** |
| `docs/GLOSSARY.md` (phase 0) | "Client work and domain-heavy products: yes. Others: when naming drift appears." | Client → add now, others → add when, trigger "naming drift appears". |
| `docs/API.md` (phase 1) | "Any API (Must if public). Libraries use docs/USAGE.md instead." | Library → skip (use `docs/USAGE.md`). |

Reading those needs string matching on English sentences, so a rewording in the kit would silently change the answer. The build couldn't fail, because nothing would look wrong. Two more gaps:
- **A one-line "why" per file:** only phase 0's rows have notes. `file-guide.md` has a "**Why:**" paragraph per file, but its headings don't match the paths one to one (`docs/specs/NNN-feature/` vs `docs/specs/NNN-name/`, "Agent commands / skills", "Nested AGENTS.md").
- **The same file twice:** `CONTRIBUTING.md` (phase 2, open source; phase 3, team version) and `AGENTS.md` (phase 0; nested in phase 3) appear twice with different meanings.

**So, as you suggested, propose `picker.json` in the kit repo (K1).** It's the explicit, typed form of the same decisions, and the site reads it with zod. The kit stays the only source.

### Proposed `skills/codebase-docs/references/picker.json` (kit repo)
```jsonc
{
  "version": 1,
  "projectTypes": [
    { "id": "client", "label": "Client work" },
    { "id": "saas", "label": "SaaS" },
    { "id": "open-source", "label": "Open source" },
    { "id": "internal", "label": "Internal tool" },
    { "id": "library", "label": "Library / SDK" }
  ],
  "phases": [
    { "id": "start", "n": 0, "label": "Start" },
    { "id": "first-version", "n": 1, "label": "First version" },
    { "id": "before-real-users", "n": 2, "label": "Before real users" },
    { "id": "grow", "n": 3, "label": "Grow & maintain" }
  ],
  "files": [
    {
      "id": "design-md",                 // unique; CONTRIBUTING.md and its team version get two ids
      "path": "DESIGN.md",               // shown in mono
      "phase": "start",                  // the phase it first applies in
      "why": "<one line, written in the kit>",   // e.g. condensed from file-guide.md's **Why:**
      "template": "DESIGN.md",           // a file in templates/, or null
      "guide": "designmd",               // its file-guide.md heading anchor, or null
      "rule": { "add": "when", "trigger": "Once there's a UI" },          // the default for every type
      "byType": { "library": { "add": "skip", "reason": "Libraries and CLIs without rich output don't need it" } }
    }
  ]
}
```
- **`add`** is `"now"`, `"when"` (needs a `trigger`) or `"skip"` (needs a `reason`). `byType` overrides `rule` for the named types only.
- **Phase 2's ✅ / Should / "If users" / — cells** map to now / now / when (the cell text is the trigger) / skip. "Should" stays a visible note ("should").
- **The kit keeps `selection.md` as the readable guide.** A small kit test checks that every file and phase in `picker.json` matches `selection.md`, so the two can't drift. That's the kit's call (K2).
- **Getting it here takes three steps, each its own PR:**
  1. `picker.json` and its test land in the kit repo.
  2. The kit tags a release.
  3. `chore(kit): bump to vX.Y.Z` here.
  
  Until then the picker can't be built to this spec (K3).

## User stories
- As a **developer starting a project**, I pick "SaaS" and "Start" and see the four or five files to write today, and what to add later and when.
- As a **freelancer before handover**, I pick "Client work" and "Before real users" and see `docs/HANDOVER.md` marked as an "Add now" file.
- As a **library author**, I don't get told to write a `DESIGN.md` or a `docs/BILLING.md`.
- As **anyone**, I can copy the result as a Markdown checklist, and share a link that opens the same answer.
- As a **keyboard, screen-reader or no-JS user**, I can make both choices and read the result.

## Content
| Item | Text | Source |
|---|---|---|
| Section | `<section id="picker">`: the header's nav link "Picker" (spec 002) | fixed |
| h2 | Which files does your project need? | maintainer. `nav-labels` will WARN ("Picker" isn't in the heading, K9) |
| Legends | Project type · Phase | site |
| Type pills | Client work · SaaS · Open source · Internal tool · Library / SDK | kit (`picker.json` labels, K4) |
| Phase pills | Start · First version · Before real users · Grow & maintain | kit (`picker.json` labels, K4) |
| Groups | Add now · Add when… · Skip for now | maintainer |
| Earlier-phase tag | should already exist | maintainer |
| Button | Copy as checklist → "Copied" for 2s | site (taste copy button) |

## Acceptance criteria
**Data (kit → loader → page)**
- [ ] The loader reads `picker.json` (zod: unique ids; known types and phases; a `trigger` on every `when`; a `reason` on every `skip`; each `template` is a real template file). Any mismatch fails `pnpm build`.
- [ ] `pickFiles(data, type, phase)` in `src/content/` is a pure function, and the only place the rules live:
  - files from earlier phases whose rule is `now` are **Add now**, tagged "should already exist";
  - files of the picked phase whose rule is `now` are **Add now**;
  - every `when` up to the picked phase is in **Add when…**, with its trigger;
  - every `skip` up to the picked phase is in **Skip for now**, with its reason;
  - files of later phases are not listed (K5).
- [ ] **Unit tests** on the real kit data:
  - Client + Before real users includes `docs/HANDOVER.md`;
  - Library + Start does not include `DESIGN.md` in Add now or Add when;
  - SaaS + Before real users includes `docs/BILLING.md`.
  
  Plus the cumulative rule, the checklist text and the URL parsing.

**Controls**
- [ ] Two `<fieldset>`s with a visible `<legend>`, each holding native radios (one name per group). Arrow keys move within a group, as browsers do. Each radio is visually hidden inside its `<label>`, which is styled as a taste pill, 44px tall.
- [ ] Checked pill: action fill. Hover: the taste step. Focus: the taste focus ring on the pill (`:has(:focus-visible)`). Pills wrap to two rows on a phone and never scroll sideways.
- [ ] **Default: SaaS + Start** (K6), unless the URL says otherwise.

**Results**
- [ ] Three groups, each an `h3` with its count ("Add now · 5"), as lists. Each item shows:
  - the file name as a `<Badge tone="file">`;
  - the one-line why;
  - for Add when…, the trigger ("When: Once there's a UI");
  - for Skip for now, the reason;
  - a link to its template, `#template-<slug>`, the anchor the template gallery and spec 004 already use (K7). A file with no template links to its entry in the kit's file guide on GitHub instead.
- [ ] An empty group shows one muted line (for example "Nothing to skip for SaaS at this phase"), never a blank box.
- [ ] From 1024px the three groups sit side by side (Add now wider); below that they stack, Add now first. The section is two screens at 1440 (`--h: 2`), K8.

**Without JS, URL and copy**
- [ ] **No JS:** all 20 answers (5 types × 4 phases) are rendered at build time, and CSS shows the one whose radios are checked (`:has(:checked)`). Changing a pill works with no script, which spec 001 asks for ("works without JS, except copy").
- [ ] **URL:** with JS, the page reads `?type=&phase=` on load and checks those radios. Each change writes the query with `history.replaceState`, keeping `#picker` and adding no history entry. Ids are `type=saas&phase=before-real-users` (readable, from `picker.json`). An unknown value falls back to the default without an error.
- [ ] **Copy as checklist** writes Markdown to the clipboard. Skip for now is left out, and should-exist items stay unchecked so you verify them:
  ```md
  ## Docs for SaaS · Before real users
  ### Add now
  - [ ] `SECURITY.md`: how to report a vulnerability
  - [ ] `PROJECT.md` (should already exist)
  ### Add when…
  - [ ] `docs/AUTH.md`: when you have users or roles
  ```
  The button's glyph swaps to a check and its label to "Copied" for 2s; a polite live region says it. If the clipboard is refused, the button reads "Couldn't copy: select the text below", and the checklist shows in a read-only text area.

**Motion** (emilkowalski-motion, inside taste)
- [ ] Pills: the taste press. A changed result fades in over 160ms, rising 4px, transform and opacity only, with no stagger (lists run to 15 items). Nothing animates height, and nothing moves by itself or with the scroll. Under reduced motion it swaps at once.

**Checks**
- [ ] `copy-lint`, `consistency` and the layout check at 1440, 1024, 820, 768 and 390, dark and light, JS on and off.
- [ ] `tap-size` and the keyboard (Tab into a group, arrows across it).
- [ ] The weight of the 20 rendered answers stays under 25 kB gzipped in `perf.mjs` (K10).
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- **The kit adds a type or phase:** the zod schema fails until the site is updated (AGENTS.md: a new shape needs a human).
- **A file has no template:** its link goes to the file guide on GitHub; it never links to a template that doesn't exist.
- **Placeholder paths** (`docs/specs/NNN-name/`, `docs/decisions/NNNN-title.md`) show as the kit writes them.
- **The "Situational" and "Usually skip" lists** aren't per type or phase, so they aren't in the picker. One line under the results links to them in `selection.md` on GitHub.
- **A long trigger** (`docs/COMPLIANCE.md`) wraps; it is never cut.

## Out of scope
- The template gallery the links point to (the next spec). Until it's built those links are among the known missing-section FAILs.
- Changing the kit's rules: that's done in `picker.json` in the kit repo.
- Analytics on the copy button (not approved).

## Open questions: decisions to make (recommendation first)
- **K1. `picker.json` in the kit**, not string-matching `selection.md`'s prose. *Recommend: yes.* (Alternative: parse `selection.md` now. The prose rows then show as "Add when" with the kit's full sentence as the trigger, so Library + Start **would** list `DESIGN.md` under "Add when: Once there's a UI. Skip for libraries…", and your second test would have to change.)
- **K2. How the kit keeps `picker.json` and `selection.md` in step.** *Recommend: a kit test that both name the same files per phase.* (Alternative: generate `selection.md`'s tables from `picker.json`.)
- **K3. Who writes `picker.json`?** *Recommend: I draft it in the kit repo on a branch, if you add that repo to this session with push access; you review and merge, then tag.* The site build waits for the bump. (Alternative: you write it; I build against a test fixture meanwhile and switch at the bump.)
- **K4. Labels come from the kit.** Your request says "Library/SDK" and "Grow & maintain"; `selection.md` says "Library" and "Grow / maintain". *Recommend: put your wording in `picker.json`*, so the site and the kit agree.
- **K5. Later phases aren't listed.** "Skip for now" holds the files the kit says to skip for this type, not the next phases' files, which would add 10–20 rows at "Start". *Recommend: yes*, with one quiet line: "Pick a later phase to see what comes next." (Alternative: list later-phase files under Skip for now, each with "from Before real users".)
- **K6. Default selection:** SaaS + Start. *Recommend: yes:* the most common visitor, and the shortest useful answer. Spec 001 (2026-12-08) said "grouped by phase"; this spec replaces that with your three groups.
- **K7. Template links use `#template-<slug>`** (for example `#template-design-md`), the anchors the header menu and the #why cards already use, not `#templates/<file>`. *Recommend: yes:* one anchor scheme across the page.
- **K8. Layout:** three groups side by side from 1024 inside one taste `.frame` (the tool shown as product UI, which also gives the section its visual), two screens at 1440. *Recommend: yes.*
- **K9. `nav-labels` WARN:** the nav says "Picker" and the heading doesn't. *Recommend: keep your heading and accept the WARN* (as #why did).
- **K10. Render all 20 answers in the HTML** so the picker works without JS. *Recommend: yes*, if `perf.mjs` keeps it under 25 kB gzipped. Otherwise only the default answer works without JS, and JS renders the rest.
