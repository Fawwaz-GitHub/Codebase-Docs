import type { CSSProperties } from "react";
import type { Layer } from "@/content/layers";
import { Badge } from "@/components/ui/Badge";
import { ICONS } from "@/components/ui/icons";
import { LayersOpen } from "@/components/sections/LayersOpen";

/**
 * The five layers (spec 006). Site copy: the questions and the callout. The names, order and files are
 * checked against the kit's guide §4 at build time (page.tsx → assertLayers).
 */
export const FIVE_LAYERS: readonly Layer[] = [
  {
    n: 1,
    name: "Why",
    question: "What is this and why does it exist?",
    files: ["PROJECT.md"],
    callout: "Most repos skip this layer — so agents build the wrong thing, efficiently.",
  },
  { n: 2, name: "What", question: "What exactly are we building?", files: ["docs/specs/", "docs/GLOSSARY.md"] },
  {
    n: 3,
    name: "How",
    question: "How is it built, styled and tested?",
    files: ["AGENTS.md", "docs/ARCHITECTURE.md", "DESIGN.md", "docs/decisions/"],
  },
  { n: 4, name: "Operate", question: "How do we ship, secure and fix it?", files: ["docs/runbooks/", "SECURITY.md", "CHANGELOG.md"] },
  {
    n: 5,
    name: "Collaborate",
    question: "How do people and agents join in?",
    files: ["CONTRIBUTING.md", "docs/HANDOVER.md", "docs/ONBOARDING.md"],
  },
];

/** Stair height in viewBox units: one unit a step; the SVG is stretched to the list (preserveAspectRatio none). */
const STEPS = FIVE_LAYERS.length;

/** Segment n: the riser up from the step before (none for the first), then its tread. */
function segment(i: number): string {
  const x = i * 100;
  const y = STEPS - 1 - i;
  return i === 0 ? `M0 ${y}H100` : `M${x} ${y + 1}V${y}H${x + 100}`;
}

/**
 * Desktop (1024+): a staircase of five steps rising from Why, the callout above step 1, hover or focus brings a
 * layer forward. Below 1024: the same <details> as an accordion, layer 1 open. Files are real text at rest.
 */
export function Layers({ layers, guideUrl }: { layers: readonly Layer[]; guideUrl: string }) {
  return (
    <section className="section layers" id="layers" aria-labelledby="layers-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="layers-h">Five layers of project context</h2>
        </div>
        <div className="layers__diagram">
          <svg
            className="layers__stair"
            viewBox={`0 0 ${STEPS * 100} ${STEPS - 1}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            {layers.map((l, i) => (
              <path key={l.n} className="layers__seg" data-n={l.n} d={segment(i)} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <ol className="layers__list" role="list">
            {layers.map((l, i) => (
              <li key={l.n} className="layer" data-n={l.n} style={{ "--i": i } as CSSProperties}>
                <details className="layer__d" open={i === 0}>
                  <summary className="layer__sum" aria-describedby={l.callout ? "layers-callout" : undefined}>
                    <span className="layer__num" aria-hidden="true">
                      {l.n}
                    </span>
                    <span className="layer__title">
                      <span className="sr-only">Layer {l.n}, </span>
                      <span className="layer__name">{l.name}</span>
                      <span className="sr-only">: </span>
                      <span className="layer__q">{l.question}</span>
                    </span>
                    <svg
                      className="ic ic-svg ic-20 layer__chev"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false"
                      dangerouslySetInnerHTML={{ __html: ICONS["chevron-down"] }}
                    />
                  </summary>
                  <div className="layer__body">
                    <span className="sr-only">Files: </span>
                    <ul className="layer__files" role="list">
                      {l.files.map((f) => (
                        <li key={f}>
                          <Badge tone="file">{f}</Badge>
                        </li>
                      ))}
                    </ul>
                    {l.callout && (
                      <p className="layers__callout" id="layers-callout">
                        {l.callout}
                      </p>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>
        <p className="layers__more">
          <a className="link" href={guideUrl}>
            See every file by layer in the guide
          </a>
        </p>
        <LayersOpen />
      </div>
    </section>
  );
}
