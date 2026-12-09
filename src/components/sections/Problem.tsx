import type { CSSProperties } from "react";
import type { KitPathRef } from "@/content/kit-paths";
import { Badge } from "@/components/ui/Badge";
import { ICONS, type IconName } from "@/components/ui/icons";

export interface ProblemCard extends KitPathRef {
  /** What the agent does without the file: the card's title. */
  failure: string;
  /** Words after the file name, in the text face ("guardrails"). */
  suffix?: string;
  icon: IconName;
}

/**
 * The six failures and the file that stops each (spec 004). Site copy; the paths, templates and the
 * "Guardrails" heading are checked against the kit at build time (page.tsx → assertKitPaths).
 */
export const PROBLEM_CARDS: readonly ProblemCard[] = [
  { failure: "Builds features nobody asked for", path: "PROJECT.md", template: "project-md", icon: "compass" },
  { failure: "Runs the wrong test command", path: "AGENTS.md", template: "agents-md", icon: "terminal" },
  { failure: "Generic, inconsistent UI", path: "DESIGN.md", template: "design-md", icon: "palette" },
  { failure: "Calls one thing three names", path: "docs/GLOSSARY.md", template: "glossary-md", icon: "tags" },
  { failure: "Reopens settled decisions", path: "docs/decisions/", template: "adr", icon: "history" },
  {
    failure: "Edits applied migrations or commits secrets",
    path: "AGENTS.md",
    suffix: "guardrails",
    heading: "Guardrails",
    template: "agents-md",
    icon: "shield-alert",
  },
];

/** The problem section (spec 004): the dealt `bg-band` ground, six linked cards three across. */
export function Problem({ templateHrefs }: { templateHrefs: Readonly<Record<string, string>> }) {
  return (
    // six stacked cards take two phone screens (--hm, system.css)
    <section className="section bg-band problem" id="why" aria-labelledby="why-h" style={{ "--hm": 2 } as CSSProperties}>
      <div className="wrap">
        <div className="section-head">
          <h2 id="why-h">Without written context, agents guess.</h2>
          <p>Whatever isn&apos;t written down, your agent makes up — confidently.</p>
        </div>
        <ul className="grid problem__grid" role="list">
          {PROBLEM_CARDS.map((card) => (
            <li key={card.failure} className="span-4 problem__item">
              <a className="card problem__card" href={templateHrefs[card.template]}>
                <svg
                  className="ic ic-svg ic-24 problem__icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: ICONS[card.icon] }}
                />
                <h3>{card.failure}</h3>
                <p className="problem__fix">
                  <span className="problem__arrow" aria-hidden="true">
                    →
                  </span>
                  <span className="sr-only">. Fixed by </span>
                  <Badge tone="file">{card.path}</Badge>
                  {card.suffix && <span className="problem__suffix">{card.suffix}</span>}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
