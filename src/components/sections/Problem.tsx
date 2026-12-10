import type { CSSProperties } from "react";
import type { KitPathRef } from "@/content/kit-paths";
import { escapeHtml } from "@/content/html/escape";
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

/**
 * The section's inside as static HTML: the dealt `iris-opens` moment (spec 015) adds its stage to the section and
 * runs as the page loads, maybe before React hydrates it, so React must not own these children (as #tools does
 * for diagram.js). The same markup the JSX gave.
 */
export function problemHtml(templateHrefs: Readonly<Record<string, string>>): string {
  const cards = PROBLEM_CARDS.map((card) => {
    const href = templateHrefs[card.template];
    if (!href) throw new Error(`problem: no template link for ${card.template}`);
    return (
      `<li class="span-4 problem__item"><a class="card problem__card" href="${escapeHtml(href)}">` +
      `<svg class="ic ic-svg ic-24 problem__icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[card.icon]}</svg>` +
      `<h3>${escapeHtml(card.failure)}</h3>` +
      `<p class="problem__fix"><span class="problem__arrow" aria-hidden="true">→</span><span class="sr-only">. Fixed by </span>` +
      `<code class="badge badge--file">${escapeHtml(card.path)}</code>` +
      (card.suffix ? `<span class="problem__suffix">${escapeHtml(card.suffix)}</span>` : "") +
      `</p></a></li>`
    );
  }).join("");
  return (
    `<div class="wrap"><div class="section-head"><h2 id="why-h">Without written context, agents guess.</h2>` +
    `<p>Six mistakes agents make on real projects, and the file that stops each one.</p></div>` +
    `<ul class="grid problem__grid" role="list">${cards}</ul></div>`
  );
}

/**
 * The problem section (spec 004): the dealt `bg-band` ground, six linked cards three across. It hosts the dealt
 * `iris-opens` moment (spec 015): from 640px a disc opens from the hero's ground onto the band.
 */
export function Problem({ templateHrefs }: { templateHrefs: Readonly<Record<string, string>> }) {
  return (
    // six stacked cards take two phone screens (--hm, system.css)
    <section
      className="section bg-band problem"
      id="why"
      aria-labelledby="why-h"
      style={{ "--hm": 2 } as CSSProperties}
      data-moment="iris-opens"
      data-moment-opts='{"from": "base"}'
      dangerouslySetInnerHTML={{ __html: problemHtml(templateHrefs) }}
    />
  );
}
