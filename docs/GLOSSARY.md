# Glossary
Use these exact terms in page copy, component names and code. They match the kit repo. If the kit renames something, change it here first.

| Term | Code name | Meaning | Don't say |
|---|---|---|---|
| codebase-docs-kit / the kit | `kit` | The whole open source project: guide, skill, templates, examples | "the framework", "the tool", "the platform" |
| guide | `guide` | `guide/AI_ERA_CODEBASE_DOCS_GUIDE.md`: the full explanation of every file | "the book", "the docs" (ambiguous) |
| skill | `skill` | The `codebase-docs` Claude skill that writes the docs for you | "the AI", "the bot", "the agent" |
| plugin | `plugin` | How the skill is installed in Claude Code (`/plugin install codebase-docs@codebase-docs-kit`) | "extension", "add-on" |
| template | `template` | A copy-paste starting file in `skills/codebase-docs/templates/` | "boilerplate", "starter" |
| example | `example` | A fictional worked example in `examples/` (fitzone-booking, sunrise-dental, taskboard-audit) | "case study", "customer story" (they're fictional) |
| set up / audit / phase upgrade | `setup` / `audit` / `phaseUpgrade` | The skill's three jobs | "generate", "scan", "migrate" |
| project type | `projectType` | Client work, SaaS, open source, internal tool, library | "category", "use case" |
| phase | `phase` | Start · first version · before real users · grow/maintain | "stage", "level" |
| template gallery | `TemplateGallery` | The section that shows the kit's templates, loaded from `kit/` at build time | "samples", "library" |
| file picker | `FilePicker` | The section where a visitor picks project type + phase and sees which files they need (from `selection.md`) | "wizard", "generator", "quiz" |
| AI coding agent | — | Claude Code, Cursor, Copilot, etc. working on a repo | "AI" on its own |
| source of truth | — | `AGENTS.md`; tool files like `CLAUDE.md` only point to it | — |
