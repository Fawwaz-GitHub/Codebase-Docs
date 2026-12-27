import type { CSSProperties } from "react";
import type { Annotation, BeforeAfterData, Panel } from "@/content/before-after";
import type { Demo, DemoPanel } from "@/content/demo";
import { Badge } from "@/components/ui/Badge";
import { Snippets } from "@/components/ui/Snippets";
import { Tabs } from "@/components/ui/Tabs";

const LABEL: Record<Panel, string> = { before: "Without docs", after: "With docs" };

interface BeforeAfterProps {
  demo: Demo;
  data: BeforeAfterData;
  /** Both screenshots and the transcripts link exist (spec 005, B4). */
  claimReal: boolean;
}

/**
 * The same prompt run without and with the kit's docs (spec 005). Two panels side by side from 1024px,
 * the taste tabs below that, both stacked without JS. Media is the maintainer's real output in
 * public/demo/; annotations come from src/content/before-after.ts. A missing file shows a labelled
 * placeholder, never a made-up output.
 */
export function BeforeAfter({ demo, data, claimReal }: BeforeAfterProps) {
  const items = (["before", "after"] as const).map((panel) => ({
    id: `ba-${panel}`,
    label: LABEL[panel],
    content: <PanelView panel={panel} media={demo[panel]} notes={data.annotations.filter((a) => a.panel === panel)} />,
  }));
  const hasMedia = Boolean(demo.before.image || demo.after.image);
  return (
    // with a real screenshot in, the section takes two screens where both panels show (globals.css)
    <section
      className={`section before-after${hasMedia ? " before-after--media" : ""}`}
      id="before-after"
      aria-labelledby="before-after-h"
    >
      <div className="wrap">
        <div className="section-head">
          <h2 id="before-after-h">The same prompt, with and without docs.</h2>
        </div>
        <Tabs label="Agent output" items={items} stackWithoutJs className={hasMedia ? "ba fill" : "ba"} />
        <p className="ba__caption">
          {claimReal ? (
            <>
              Real outputs · same prompt · same model ·{" "}
              <a className="link" href={data.transcriptsUrl ?? undefined}>
                Read the transcripts
              </a>
            </>
          ) : (
            <>
              <strong>Placeholder</strong> · real outputs, the same prompt and model, coming soon
            </>
          )}
          {data.prompt && (
            <>
              <br />
              Prompt: <code className="file">{data.prompt}</code>
            </>
          )}
        </p>
        {/* hovering or focusing a note lights its marker: one rule per annotation, from the data file */}
        {data.annotations.length > 0 && (
          <style>
            {data.annotations
              .map(
                (a) =>
                  `.ba__panel:has(.ba__note[data-n="${a.n}"]:is(:hover,:focus-visible)) .ba__marker[data-n="${a.n}"]{--on:1}`,
              )
              .join("")}
          </style>
        )}
      </div>
    </section>
  );
}

function PanelView({ panel, media, notes }: { panel: Panel; media: DemoPanel; notes: Annotation[] }) {
  const { image, snippets } = media;
  const ratio = image ? `${image.width} / ${image.height}` : "16 / 10";
  return (
    <div className="ba__panel">
      <h3 className="ba__label">{LABEL[panel]}</h3>
      <figure className="frame ba__frame" style={{ aspectRatio: ratio } as CSSProperties}>
        {image ? (
          <div className="ba__shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, images unoptimized; size from the PNG header */}
            <img
              src={image.src}
              width={image.width}
              height={image.height}
              loading="lazy"
              decoding="async"
              alt={`The agent's output ${LABEL[panel].toLowerCase()}; the full text is below`}
            />
            {notes.map((a) => (
              <span
                key={a.n}
                className="ba__marker"
                data-n={a.n}
                aria-hidden="true"
                style={{ left: `${a.x}%`, top: `${a.y}%` } as CSSProperties}
              >
                {a.n}
              </span>
            ))}
          </div>
        ) : (
          <figcaption className="ba__placeholder">
            <span>
              <strong>Placeholder</strong> · <code className="file">{panel}.png</code> not added yet
            </span>
          </figcaption>
        )}
      </figure>
      <ol className="ba__notes" aria-label={`Differences, ${LABEL[panel].toLowerCase()}`}>
        {notes.length > 0 ? (
          notes.map((a) => (
            <li key={a.n} className="ba__note" data-n={a.n} tabIndex={0}>
              <span className="ba__num" aria-hidden="true">
                {a.n}
              </span>
              <span>
                <span className="sr-only">{a.n}. </span>
                {a.text}
                {a.file && (
                  <>
                    {" "}
                    <Badge tone="file">{a.file}</Badge>
                  </>
                )}
              </span>
            </li>
          ))
        ) : (
          <li className="ba__note ba__note--placeholder">
            <strong>Placeholder</strong> · annotations come with the real outputs
          </li>
        )}
      </ol>
      {snippets ? (
        <Snippets tree={snippets} label={`${LABEL[panel]}: the output as text`} />
      ) : (
        <p className="ba__placeholder ba__placeholder--text">
          <strong>Placeholder</strong> · <code className="file">{panel}-snippets.md</code> not added yet
        </p>
      )}
    </div>
  );
}
