# Changelog

All notable changes to the site. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); the site isn't versioned yet, so everything is under Unreleased. Kit changes are in the [kit's own changelog](https://github.com/Fawwaz-GitHub/codebase-docs-kit/blob/main/CHANGELOG.md).

## [Unreleased]

### Added
- The page describes codebase-docs-kit v0.2.0, read from the kit at build time.
- Header: the section links, the Templates menu, a light/dark/system theme switch, the kit's GitHub star count, and Install.
- Hero: what the kit is, with a window showing the skill writing a project's docs.
- Why: six ways agents go wrong without docs, each linked to the file that fixes it.
- Before and after: the same prompt with and without docs, the maintainer's real Claude Code plans with four numbered notes and a link to the full transcripts.
- The five layers of project context, from the kit's guide.
- Every tool: one `AGENTS.md`, pointed to by each tool's own file.
- FAQ: nine questions, also published as FAQPage structured data.
- Close and footer: one last Install, Star on GitHub, the kit's guide, templates, examples and license, and the kit version.
- Share card for links (Open Graph and X), a favicon, a canonical URL, `sitemap.xml` and `robots.txt`.
- `/llms.txt`: the kit summarised for AI agents, with links to its guide, templates and examples.
- Cookieless page-view analytics (Vercel Web Analytics, from the site's own domain).
- On phones the hero shows at once, with a still picture in place of the moving effect, so the page loads faster.
- On laptops and desktops the file picker and the template gallery fill their two screens: a long answer or template shows more before it scrolls, and picking an answer no longer moves the page.
- A statement section with the kit's own words on why agents need docs, lighting up word by word as you scroll; the Why section opens through a widening circle on larger screens.

### Changed
- The header is now a frosted glass bar, and its Install button is slimmer, without the arrow.
- The close's full-width install bar is now a normal-size button with "Star on GitHub" beside it.
- Polish: in before and after, both columns line up and the plans' text fills the section; the template list's phases form one column; rendered Markdown shows its list bullets and keeps each heading with its own text; the footer's "read its PROJECT.md" keeps its space on phones.
- The Why section's opening circle no longer shifts the page's layout while you scroll (it looks the same).
- Template gallery: the grey text on the open or hovered template's row is now the ink, so it meets AA contrast (it was 4.1:1).
- FAQ: "Will it overwrite my existing docs?" now answers "It shouldn't.", which is what the skill can promise.

### Fixed
- On a short, wide browser window the footer's links no longer overlap the closing heading and button.
