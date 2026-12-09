# Spec 011: Every tool (#tools)
**Status:** Draft (2026-12-09). Waiting for answers to T1–T9.
**Goal:** PROJECT.md goal #1 (what the kit is, quickly) · #3 (every fact matches the kit). The kit's PROJECT.md goal 2: "The templates work with **any AI tool**: `AGENTS.md` is the source of truth, and tool-specific files (`CLAUDE.md`, `.cursorrules`, …) only point to it."

Numbered 011 because 010 is install (the request said `010-tools`).

## Why
Visitors who don't use Claude assume a "Claude skill" is no use to them. The kit's answer is one `AGENTS.md` with every tool's own file pointing to it. A picture of that answers "does it work with my tool?" in one look, and the closing line says which part needs Claude.

## What the kit has today (v0.1.0, checked)
- **The pointer rule:** `file-guide.md`'s heading "CLAUDE.md and other tool-specific files" lists `` (`CLAUDE.md`, `.cursorrules` / `.cursor/rules/`, `.github/copilot-instructions.md`, `GEMINI.md`) ``, with "**Must:** a pointer to AGENTS.md (or a symlink)". The guide says the same (line 628: "Keep `AGENTS.md` as the single source of truth; point to it.").
  - So the four files and "points to AGENTS.md" are kit facts, and the build can check them.
  - The kit names `.cursorrules` too; the request shows `.cursor/rules/` only.
- **Which tool reads which file isn't in the kit.** That's a claim about each tool, so it lives in the site's data file with a source URL (below).
- **"The templates and guide work with any tool"** is the kit's claim: README line 5 ("The templates work with any AI tool") and PROJECT.md goal 2.

## User stories
- As a **Cursor or Copilot user**, I want to see my tool on the page, so I know the kit isn't Claude-only.
- As a **developer with several tools**, I want to see that one file feeds all of them, so I don't keep four copies.
- As the **maintainer**, I want every tool claim in one data file with its source, so I can verify them before launch.

## Layout
- `section#tools`, plain ground, `--h: 1`. The h2 is **"One source of truth, every tool."**, then the diagram, then the closing line and the link.
- **The diagram (T1):** the taste `hub` layout from `public/assets/diagrams/diagram.js` (HTML and SVG), section-sized (1200×560 from 1024). It's text only, with no icons and no logos.
  - **Centre:** the pill `AGENTS.md`.
  - **Four spokes**, each a pill with two lines (T3):
    - `CLAUDE.md`: "Claude Code · points to AGENTS.md"
    - `.cursor/rules/`: "Cursor · points to AGENTS.md"
    - `.github/copilot-instructions.md`: "GitHub Copilot · points to AGENTS.md"
    - `GEMINI.md`: "Gemini CLI · points to AGENTS.md"
  - **Below 480px** the taste hub draws itself as an outline, one row per file.
  - **Motion:** the taste pulse. It ripples out from `AGENTS.md` along each spoke, one beat apart, in one 3.2s cycle that repeats. It restarts on hover or focus, gets the system's pause disc, and holds still on a phone and under reduced motion.
- **Under it**, one line of body text: "The skill runs in Claude. The templates and guide work with any tool that reads Markdown." Then the `.link` "Which tools read AGENTS.md?" to `https://agents.md` (an external link with the taste arrow; it opens in the same tab, like the GitHub links).
- **Without JS:** the server renders the same facts as a list in the diagram's box, which diagram.js replaces when it runs (T5). Screen readers get the diagram's `alt` sentence.

## Data
- **New `src/content/tools.ts`** (the request's data file). Each entry has:
  - `path`: as the kit writes it, e.g. `.cursor/rules/`;
  - `tool`: e.g. "Cursor";
  - `claim`: e.g. "Cursor reads project rules from `.cursor/rules/`";
  - `source`: the tool's own docs URL;
  - `verified`: `false` until the maintainer checks it, then the date.

  The centre and the closing line carry their own claims and sources, pointing at the kit files at the pinned commit:
  - "points to AGENTS.md": the file guide's heading;
  - "The skill runs in Claude" and "any tool": the README and the kit's PROJECT.md.
- **Draft sources** (only the first could be reached from here; the others are refused by this session's network, so **all four are `verified: false`**):

  | File | Tool | Source |
  |---|---|---|
  | `CLAUDE.md` | Claude Code | https://code.claude.com/docs/en/memory (HTTP 200 on 2026-12-09) |
  | `.cursor/rules/` | Cursor | https://docs.cursor.com/context/rules (TODO: verify) |
  | `.github/copilot-instructions.md` | GitHub Copilot | https://docs.github.com/en/copilot/customizing-copilot/adding-repository-custom-instructions-for-github-copilot (TODO: verify) |
  | `GEMINI.md` | Gemini CLI | https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-md.md (TODO: verify) |

- **Build checks:**
  - Every `path` must be one the kit's file-guide heading names, or the build fails, the same way spec 004 checks the problem cards' file names. A file the kit drops can't stay on the site.
  - Every source must be an https URL.
  - While any claim is unverified, `pnpm build` prints a warning that lists them (T6).
- **Tests:**
  - the data file against the real kit (paths named, URLs valid, the centre is `AGENTS.md`);
  - a kit copy with a file renamed fails;
  - the markup: one `h2`, the agents.md link, the no-JS list, the diagram spec JSON (four spokes, the alt sentence).

## Acceptance criteria
- [ ] `section#tools` with the h2, the diagram, the line and the agents.md link, in that order.
- [ ] The diagram is the taste hub: `AGENTS.md` in the centre and four spokes, each labelled with the file, its tool and "points to AGENTS.md". There are no logos or icons.
- [ ] Every file name and tool claim comes from `src/content/tools.ts`, each with a source URL. The file names are checked against the kit at build time.
- [ ] Unverified claims are listed by the build. Nothing is marked verified that wasn't checked by a person.
- [ ] Without JS the same facts show as a list. The diagram has an `alt`. The pulse rests under reduced motion and on a phone, and it has a pause disc.
- [ ] File names in mono.
- [ ] One screen at 1440, 1024, 820, 768 and 390.
- [ ] Taste checks:
  - copy-lint, consistency, and the layout check at 1440, 1024, 820, 768 and 390;
  - dark and light, JS on and off;
  - perf.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass.

## Edge cases
- The kit renames or drops a pointer file: the build fails and names it.
- A spoke label wider than its pill at 1024 (`.github/copilot-instructions.md` is the longest): the hub tries a tighter ellipse, then shorter pills (diagram.js). Check at 1024, and at 820 where it's still a hub.
- diagram.js fails or is blocked: the server-rendered list stays.

## Out of scope
- Third-party logos (the request). Taste rule 7 prefers real icons; the request wins, recorded in DESIGN.md.
- More tools (Windsurf, Zed, Codex and others that read `AGENTS.md` directly): the agents.md link covers them.
- Checking the source URLs automatically (this session's network can't reach most of them).

## Open questions (recommendations first)
- **T1. The diagram's code.** The taste way is `diagram.js` with `data-diagram`. It weighs **30 kB gzipped plus 7 kB of CSS**, loaded as a module, and it's the first client-side asset of that size on the page. AGENTS.md says to ask at ~30 kB.
  - *Recommend:* the taste `diagram.js`, as DESIGN.md asks ("follow the taste skill; don't override it"). It brings the pulse, the phone outline, the pause disc and reduced motion. Load it only on this page's one diagram (`mount.js`, `type="module"`, which never blocks the first paint).
  - *Alternative:* a hand-drawn server SVG, like the five layers' stair. It's under 2 kB and works without JS, but it has no taste pulse or phone outline, and it's a second diagram system.
- **T2. Place.** *Recommend:* after #how-it-works and before #install. It answers "does it work with my tool?" just before the install tabs, whose "Any other tool" tab then does it. It isn't in the header nav, so the h2 doesn't need a nav word.
- **T3. Tool names on the spokes.** *Recommend:* each spoke reads `CLAUDE.md` / "Claude Code · points to AGENTS.md", so a visitor finds their own tool, and the data file's claims are what's on the page. *Alternative:* the file name and "points to AGENTS.md" only, with the tools named only in the alt text.
- **T4. `.cursor/rules/` or `.cursorrules`.** The kit writes "`.cursorrules` / `.cursor/rules/`". *Recommend:* `.cursor/rules/` only, as you asked. It's one of the names the kit gives, so the build check passes. *Alternative:* the kit's pair on one spoke.
- **T5. Without JS.** *Recommend:* a server-rendered list inside the diagram box: `AGENTS.md`, then four rows "file · tool · points to AGENTS.md". diagram.js replaces it. If the script fails, the list is still right.
- **T6. Unverified claims at launch.** *Recommend:* the build warns while any claim is unverified, and the launch checklist (PROJECT.md, when it has one) says to run `pnpm build` and see no warning. *Alternative:* the build fails on unverified claims once `LAUNCH=1` is set in Vercel's production settings.
- **T7. The closing line's link.** *Recommend:* "Which tools read AGENTS.md?" as the system `.link` under the line. It's external and plain, with no tracking, and agents.md is named in the data file as a source too.
- **T8. Heading.** "One source of truth, every tool." has nouns and no nav word to match. copy-lint may WARN it as a two-fragment line (`copy-two-fragment`). *Recommend:* keep it as your copy, and if it WARNs, keep it with that reason.
- **T9. The diagram's pulse and the page's motion.** The hero has the page's only loop, and two loops never share a screen (taste). Here, a section below, the pulse is allowed (tech page, a diagram card, 2.5–4s). *Recommend:* the default `comet` pulse at a 3.2s cycle, with rings round the centre (the hub's default ground).

---

## Plan
- **Approach:**
  - The data file and the kit check first.
  - Then the section: the hub spec is built from the data (labels and the alt sentence), mounted with the taste `mount.js`, with the no-JS list inside.
  - Load `diagram.css` and `mount.js` from `public/assets/diagrams/` (the taste files, unedited), on this section only.
- **Files/modules:**
  - `src/content/tools.ts` (+ test)
  - `src/components/sections/Tools.tsx`
  - the `globals.css` "tools (spec 011)" block
  - `page.tsx`: mounted now, between Layers and the kit-bump sections. It needs no new kit content, so it can go on the page today.
- **Docs:** the DESIGN.md "Every tool" paragraph (and the no-logos decision), spec 001's order, the PROJECT.md status.
- **Risks & rollback:**
  - +37 kB of client code (T1).
  - Rollback: unmount `<Tools/>`.

## Tasks
- [ ] 1. Answers to T1–T9.
- [ ] 2. `tools.ts` with the four claims, sources and `verified: false`; the kit check and its tests.
- [ ] 3. `Tools.tsx`: the hub spec, the no-JS list, the line and the link; markup tests.
- [ ] 4. Taste checks at five widths, dark and light, JS on and off; perf; the gate; screenshots.
- [ ] 5. DESIGN.md, spec 001, PROJECT.md status.
