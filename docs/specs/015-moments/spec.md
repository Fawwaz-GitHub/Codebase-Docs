# Spec 015: The two dealt moments (`word-highlight` statement, `iris-opens` on #why)
**Status:** Draft (needs maintainer approval of M1–M9)
**Goal:** PROJECT.md goal #1 (what the kit is and why it matters) and the taste deal in DESIGN.md (two moments on a long page)

## Why
DESIGN.md deals two moments for this page: `iris-opens` (a section transition) and `word-highlight` (one large statement of 12–40 words in a one-screen section of its own). Every section spec so far left them out (specs 003, 004 P3, 006 L7, 009 H9, 013, 014). `layout.tsx` already preloads both, but no section carries `data-moment`, so:
- The taste gate's `moment-none` FAIL stays open: "a software page deals no moment: every kind carries one, two on a long page". The page has 11 sections, so it needs both.
- The page never states, in one line, why the kit exists. The kit's skill does, in its own opening paragraph.

## User stories
- As **a developer building with AI agents**, I want one plain sentence on why agents need these docs, so I get the point before the details (layers, picker, templates).
- As **the maintainer**, I want the statement read from the kit, so it can't drift from the skill's own words.

## Acceptance criteria
- [ ] A new section `#context` (one screen at every size, plain ground) holds a small label and one statement, mounted as `data-moment="word-highlight"` exactly as the taste page model does (`assets/moments/_demo/in-page.html`).
- [ ] The statement is the opening of the kit's `SKILL.md` (the paragraph under its h1), its first three sentences (M1). It's read at build time from `kitContent.skill`, never typed into this repo. The build fails if the paragraph is missing, if the sentences aren't found, or if the statement isn't 12–40 words.
- [ ] One phrase is in `<strong>` (M2), which the moment turns to the accent; the rest goes from half ink to ink as it crosses the middle of the screen, and back on the way up.
- [ ] `#why` carries `data-moment="iris-opens"` with `data-moment-opts='{"from": "base"}'` (M5). From 640px up an inset panel in the hero's ground opens a disc onto the band; each heading, line and card appears whole once the disc holds it, finishing before the section's top is a fifth of the screen down.
- [ ] Phones (iris only), reduced motion, no JS and a failed module: every word is in the HTML in its finished place and shows at once. `word-highlight` at rest shows the statement in ink with the phrase in the accent.
- [ ] Nothing else on the page moves with the scroll. The gate's `scroll-reveal` and `scroll-linked` findings inside the two `[data-moment]` sections are expected (taste `moments.md`); none appears elsewhere.
- [ ] Every section still lands where its nav link points, at 1440 and 390 (`content-visibility` stays on both sections).
- [ ] The taste gate loses `moment-none`, gains no FAIL, and the layout check gives no new finding at 1440, 1024, 820, 768 and 390.
- [ ] Lighthouse mobile stays at 94 or better (median of 3), with accessibility, best practices and SEO at 100.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass. DESIGN.md, PROJECT.md and CHANGELOG.md are updated.

## Edge cases
- **The kit rewrites its opening.** The build reads the new text. If it no longer has three sentences, or the word count leaves 12–40, the build fails and names the paragraph (no fallback, no stale copy). The strong phrase (M2) is located by its words; if it's gone, the build fails too.
- **The em dash** ("it guesses — and it guesses confidently") is the kit's. `copy-lint` may flag a dash; the text is the client's own words, so a hit there is reported, not reworded (taste: "a word from the client's own copy… is waived hit by hit, the brief as the reason"). No waivers are left, so it would stay open and be reported.
- **Light and dark.** Half ink must stay readable (the moment's own aim is about 4:1). Checked in both themes; if half ink fails `text-contrast` in either, I stop and show you.
- **`#why` grows on a phone** (`--hm: 2`). No iris there (taste: phones get no stage), so nothing changes.
- **`#why`'s ground is `bg-band`, not `ground-inverse`/`ground-surface`,** which the moment's `meta.json` names. The iris paints its stage over the section's own background, so it should work, but if the band looks wrong behind the stage (a seam, the dark theme's inset band), I stop and ask rather than change the dealt ground (M6).
- **Anchors.** `#context` gets no nav link (M4). The `aria-current` line skips it, as it skips the hero.

## Out of scope
- Any other moment, or moving a dealt one to another section than the two below.
- Rewording the kit's text (a change goes to the kit repo).
- The other gate FAILs (no-visual, copy-headings, section-gaps…): later rounds.

## Decisions (recommendations; approve or change)
- **M1. The statement: the first three sentences of `SKILL.md`'s opening paragraph** (35 words):
  > An AI agent starts every session knowing nothing. Whatever isn't written down, it guesses — and it guesses confidently. The goal of this skill is the smallest set of accurate, project-specific files that removes those guesses.

  It names the problem and the answer, and it is the skill's own wording, read from the kit. *Recommend: yes.* (Alternatives: the first two sentences only, 18 words, the problem without the answer; or the opening of the kit's `PROJECT.md` problem, which says "they" and goes on to "wrong commands, wrong folders, features nobody asked for", already the cards in #why.)
- **M2. The accent phrase: "removes those guesses".** It's the answer, and it lands last as the visitor scrolls. *Recommend: yes.* (Alternative: "guesses confidently", the problem.)
- **M3. Placement: after #before-after, before #layers.** The page then reads: the problem (#why), the evidence (before/after), the reason in one line (the statement), then the five layers that answer it. *Recommend: yes.* (Alternatives: right after #why, which repeats its heading's "guess" one screen later; or just before #install, as the last word before acting.)
- **M4. The label and the name.** The taste model puts a small label over the statement (`t-label`) and names the section with `aria-label`. Label "Why the kit exists", `aria-label` the same, id `context`; no nav link (the nav keeps its six). *Recommend: yes.*
- **M5. `iris-opens` on #why, opening from the hero's ground (`from: "base"`).** #why is the only section on a ground of its own (the dealt `bg-band`); the close can't take it (spec 013: `close-type` forbids a ground behind the close). It's the page's first change of ground, right under the hero. *Recommend: yes.* (Alternative: give the statement section an inverse band, `surface-pairs`, and the iris there. That changes the dealt grounds and puts both moments on one screen's worth of scroll, so I wouldn't.)
- **M6. If `bg-band` and the iris don't sit well together, stop and ask.** No change to the dealt grounds without your say. *Recommend: yes.*
- **M7. Under 640px: `word-highlight` runs (taste: it runs on a phone), `iris-opens` doesn't (taste: no stage on phones).** This matches the phone rule you chose for the hero (L9): nothing heavy, and the statement is a cheap colour change. *Recommend: yes.*
- **M8. One screen at every size, phones included.** 35 words in the moment's large type fit one phone screen. If they don't at 320, the type steps down there (the moment's own sizes, not ours). *Recommend: yes.*
- **M9. Test for the statement's source.** A Vitest test: the statement equals the first three sentences of the real `SKILL.md`, has 12–40 words and contains the accent phrase once; a fixture without the paragraph throws. *Recommend: yes.*

---

## Plan
- **Approach:** the taste page model's markup for the statement; the moment's own header comment for the iris. Both moments are mounted by `system.js` (already imported, already preloaded in `layout.tsx`). No script of our own.
- **Files/modules:**
  - `src/content/statement.ts` (new): reads `kitContent.skill.text`, takes the paragraph under the h1, its first three sentences, checks 12–40 words and the accent phrase, returns `{ before, strong, after, words }`. Throws `KitContentError` on any miss.
  - `src/components/sections/Statement.tsx` (new, Server Component): `<section class="section statement" id="context" data-moment="word-highlight" aria-label="Why the kit exists">`, one `.wrap`, the `t-label` and `<p class="mo-wh__text">…<strong>…</strong>…</p>`.
  - `src/components/sections/Problem.tsx`: add `data-moment="iris-opens"` and the opts to the section.
  - `src/app/page.tsx`: compute the statement and mount `<Statement>` between `<BeforeAfter>` and `<Layers>`.
  - `src/app/globals.css`: only what the page model's section needs that `system.css` and the moment's CSS don't give (probably nothing beyond `--h: 1`).
  - Tests: `src/content/statement.test.ts` (M9); the site test checks the section's markup and that no kit text is hard-coded in the component.
- **Data / API changes:** none; `kitContent.skill` already holds SKILL.md's text (spec 009).
- **Risks & rollback:** the iris hides #why's blocks until the disc holds them, so a slow or failed module could leave them hidden. The taste loader adds `mo-safe` after 2.5 s and on failure, which shows everything; checked with the module blocked. Rollback: remove the two `data-moment` attributes and the section.

## Tasks
- [ ] 1. `statement.ts` and its tests (M1, M2, M9): the statement read from the kit, the build failing on a miss.
- [ ] 2. `Statement.tsx` mounted after #before-after (M3, M4); check one screen at 1440, 1024, 820, 768, 390 and 320 (M8), both themes, half-ink contrast.
- [ ] 3. `iris-opens` on #why (M5): check the stage with the band at 1440 and 1024 in both themes (M6), the finished state by a fifth of the screen, the phone and reduced motion at rest (M7), the module blocked.
- [ ] 4. Anchors at 1440 and 390; Lighthouse mobile ×3 and desktop once.
- [ ] 5. Taste gate (`moment-none` gone, no new FAIL), the full checks, DESIGN.md (Moments row and a Layout paragraph), PROJECT.md status, CHANGELOG.md.
