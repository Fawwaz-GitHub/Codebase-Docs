import type { CSSProperties } from "react";
import { trackAttrs } from "@/content/analytics";
import { HERO_HEADLINE, type HeroFile } from "@/content/hero";
import { Button, ButtonRow } from "@/components/ui/Button";

/** The kit's fictional example repo (PROJECT.md: examples use the kit's fictional projects only). */
const EXAMPLE_REPO = "fitzone-booking";

const check = (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface HeroProps {
  files: HeroFile[];
  /** The skill's steps, from the kit's SKILL.md. */
  skillSteps: string[];
  version: string;
  license: string;
  repoUrl: string;
}

/**
 * The hero (spec 003): the taste `hero--collage` (public/assets/layout/layout.css). Text left; right,
 * the lit `sky` ground with the `silk-folds` effect (system.js mounts [data-fx]), a repo window whose
 * files arrive one by one once (CSS only, globals.css), and the small card with the skill's steps
 * (the taste step loop, layout.js [data-ly-steps]). Everything is in the HTML, finished.
 */
export function Hero({ files, skillSteps, version, license, repoUrl }: HeroProps) {
  const rows = rowsFor(files);
  const fileList = files.map((f) => f.path).join(", ");
  return (
    <section className="hero hero--collage bg-mist" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text grid hero__grid">
          <div className="hero__text span-5">
            <h1 id="hero-h">{HERO_HEADLINE}</h1>
            <p className="hero__lead">
              A guide, a Claude skill and templates for the Markdown files that give AI coding agents your
              project&apos;s context — what it&apos;s for, how it&apos;s built, and what not to touch.
            </p>
            <ButtonRow>
              <Button href="#install" {...trackAttrs("install", { from: "hero" })}>
                Install the skill
              </Button>
              <Button variant="secondary" href={repoUrl} {...trackAttrs("github", { from: "hero" })}>
                View on GitHub
              </Button>
            </ButtonRow>
            <p className="hero__proof">
              Open source · {license} · Works with any tool that reads <code className="file">AGENTS.md</code>
            </p>
          </div>

          <div
            className="hero__art span-6 start-7"
            data-fx="silk-folds"
            data-fx-seed="11"
            role="img"
            aria-label={`The ${EXAMPLE_REPO} repo after the codebase-docs skill ran: ${fileList}, each with a one-line comment`}
          >
            <div className="ly-piece ly-piece--main tree-win" aria-hidden="true">
              <div className="tree-win__bar">
                <span className="tree-win__dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="tree-win__title">
                  <b>{EXAMPLE_REPO}</b> · codebase-docs v{version}
                </span>
              </div>
              <ul className="tree">
                <li className="tree__row tree__row--old">
                  <span className="tree__name">src/</span>
                </li>
                {rows.map((row, i) =>
                  row.kind === "folder" ? (
                    <li key={row.name} className="tree__row tree__row--folder" style={{ "--i": i } as CSSProperties}>
                      <span className="tree__name">{row.name}</span>
                    </li>
                  ) : (
                    <li
                      key={row.file.path}
                      className={`tree__row tree__row--new${row.file.folder ? " tree__row--in" : ""}`}
                      style={{ "--i": i } as CSSProperties}
                    >
                      <span className="tree__name">
                        <span className="tree__add">+</span>
                        {row.file.name}
                        <span className="tree__caret" />
                      </span>
                      <span className="tree__comment"># {row.file.comment}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>

            <div className="ly-piece ly-piece--note tree-card" aria-hidden="true" data-ly-steps="700">
              <div className="tree-card__head">
                <span className="tree-card__title">codebase-docs skill</span>
                <span className="tree-card__chip" data-step data-step-at={skillSteps.length + 1}>
                  Done
                </span>
              </div>
              {skillSteps.map((step) => (
                <div className="tree-card__line" key={step} data-step>
                  <i>{check}</i>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type Row = { kind: "folder"; name: string } | { kind: "file"; file: HeroFile };

/** Files in order, with a folder row ("docs/") before the first file inside it. */
function rowsFor(files: HeroFile[]): Row[] {
  const rows: Row[] = [];
  const seen = new Set<string>();
  for (const file of files) {
    if (file.folder && !seen.has(file.folder)) {
      seen.add(file.folder);
      rows.push({ kind: "folder", name: file.folder });
    }
    rows.push({ kind: "file", file });
  }
  return rows;
}
