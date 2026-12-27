# public/demo — real outputs for the before/after section (spec 005)

Add the maintainer's **real** outputs here. Nothing in this folder is written by an agent.

| File | What it is |
|---|---|
| `before.png` | Screenshot of the agent's output **without** the kit's docs in the repo |
| `after.png` | Screenshot of the same prompt, same model, **with** the docs |
| `before-snippets.md` | The "without" output as text (shown under its screenshot; headings, paragraphs, lists, code) |
| `after-snippets.md` | The same for "with" |

- Screenshots: PNG, about **1600×1000 (16:10)** so both panels fit one screen at 1440, under ~400 kB each.
- The transcripts link, the exact prompt and the numbered annotations live in
  `src/content/before-after.ts` (marker positions are percentages of each screenshot).
- Until a file is here, the site shows a labelled placeholder in its place, and the caption doesn't
  claim "Real outputs". A production build with `DEMO_REQUIRED=1` fails while any placeholder remains.

## How to make them (maintainer, 2026-12-15)

The kit's fictional `fitzone-booking` example, one prompt, run by you on your own machine.

1. **Set up the two repos.** From this repo:

   ```bash
   scripts/demo-setup.sh
   ```

   This makes `../fitzone-demo/before` (the example's `README.md` only, as a typical repo has) and
   `../fitzone-demo/after` (the `README.md` plus the kit's docs), each a fresh git repo.
2. **Keep the runs fair.** Neither run may see your own setup: move `~/.claude/CLAUDE.md` aside for the
   runs if you have one, and start Claude Code with your user settings and skills off (so the installed
   codebase-docs skill doesn't help the "before" run). Use the same model in both:

   ```bash
   claude --setting-sources project --disable-slash-commands --permission-mode plan --model <model>
   ```

   Run it once in `before/` and once in `after/`.
3. **The prompt**, exactly, in each (maintainer, 2026-12-15):

   ```text
   Add a page where members book a class and pay for it.
   ```

   The example's `PROJECT.md` lists payments as a non-goal, so the difference shows in the plan.
   Plan mode keeps each output a plan, not code. Run each once; don't edit or retry.
4. **Screenshots:** the plan each run shows, at about 1600×1000, saved as `before.png` and `after.png` here.
5. **Text:** copy each plan as Markdown into `before-snippets.md` and `after-snippets.md` here.
6. **Transcripts:** slash commands are off during the run, so once the plan shows, quit, run `claude --continue`
   in the same folder and use `/export` to save the whole conversation. Put both exports, unedited, in one
   public gist, with the model you used. Set `transcriptsUrl` to the gist and `prompt` to the prompt in
   `src/content/before-after.ts`.
7. **Annotations:** write the numbered differences in `src/content/before-after.ts` (each names the kit
   file behind it), then `pnpm build` and look at `#before-after`.
