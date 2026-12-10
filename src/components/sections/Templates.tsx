import type { GalleryEntry } from "@/content/gallery";
import { trackAttrs } from "@/content/analytics";
import { parseMarkdown } from "@/content/kit/markdown";
import { markdownViewHtml } from "@/content/html/markdown-view";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Snippets } from "@/components/ui/Snippets";
import { Tabs } from "@/components/ui/Tabs";
import { ExampleSwitch } from "@/components/sections/ExampleSwitch";
import { TemplatesNav } from "@/components/sections/TemplatesNav";

/**
 * The template gallery (spec 008). Every template the kit ships, from src/content/gallery.ts (nothing listed by
 * name here). A list of links and one viewer per template, chosen by `#templates/<file>`: CSS `:target` shows it,
 * so the gallery works without JS; TemplatesNav (client) keeps the scroll, focus and the list's current mark.
 * Only the first template's views are in the page (a desktop shows it first); TemplatesNav fills the others from
 * their prebuilt views when opened, and without JS they link to the file on GitHub (maintainer, 2026-12-10).
 */

/** The Markdown view: the file verbatim, highlighted at build time (src/content/html/markdown-view.ts). */
export function MarkdownView({ body, label }: { body: string; label: string }) {
  return (
    <pre className="md" tabIndex={0} aria-label={label}>
      <code dangerouslySetInnerHTML={{ __html: markdownViewHtml(body) }} />
    </pre>
  );
}

type Shown = { kitPath: string; githubUrl: string; download: string; downloadName: string };

function Actions({ file, text, src, track = true }: { file: Shown; text?: string; src?: string; track?: boolean }) {
  return (
    <div className="btn-row tpl__actions">
      <CopyButton
        text={text}
        src={src}
        label="Copy"
        variant="primary"
        size="md"
        // spec 014: a template copy counts once it succeeded; a filled example's copy isn't counted
        track={track ? trackAttrs("template_copy", { template: file.kitPath.split("/").pop() ?? "" }) : undefined}
      />
      <Button variant="secondary" href={file.download} download={file.downloadName}>
        Download .md
      </Button>
      <Button variant="secondary" href={file.githubUrl}>
        View on GitHub
      </Button>
    </div>
  );
}

/** A view that TemplatesNav fills when its template is opened; without JS, a link to the file on GitHub. */
function Waiting({ entry }: { entry: GalleryEntry }) {
  return (
    <>
      <p className="tpl__wait">Loading the template…</p>
      <p className="tpl__nojs">
        Read{" "}
        <a className="link" href={entry.template.githubUrl}>
          {entry.fileName} on GitHub
        </a>
      </p>
    </>
  );
}

/** The template: both views, in the page for the first template and fetched for the rest. */
function TemplateView({ entry, inline }: { entry: GalleryEntry; inline: boolean }) {
  const file = entry.template;
  const rendered = inline ? (
    <Snippets tree={parseMarkdown(file.body)} label={`${entry.fileName}, rendered`} className="snippets prose tpl__pane" />
  ) : (
    <div className="snippets prose tpl__pane" tabIndex={0} role="region" aria-label={`${entry.fileName}, rendered`} data-template-pane="rendered">
      <Waiting entry={entry} />
    </div>
  );
  const markdown = inline ? (
    <MarkdownView body={file.body} label={`${entry.fileName}, Markdown`} />
  ) : (
    <pre className="md" tabIndex={0} aria-label={`${entry.fileName}, Markdown`}>
      <code data-template-pane="markdown">
        <Waiting entry={entry} />
      </code>
    </pre>
  );
  return (
    <div className="tpl__file tpl__file--template">
      {inline ? <Actions file={file} text={file.body} /> : <Actions file={file} src={file.views} />}
      <Tabs
        label={`${entry.fileName}: view`}
        stackWithoutJs
        className="tpl__tabs"
        items={[
          { id: `tpl-${entry.slug}-r`, label: "Rendered", content: rendered },
          { id: `tpl-${entry.slug}-m`, label: "Markdown", content: markdown },
        ]}
      />
    </div>
  );
}

/** The filled example: empty panes that ExampleSwitch fills from the prebuilt views when the switch is turned on. */
function ExampleView({ entry }: { entry: GalleryEntry }) {
  const ex = entry.example!;
  const name = `${ex.folder}/${ex.relPath}`;
  return (
    <div className="tpl__file tpl__file--example">
      <Actions file={ex} src={ex.views} track={false} />
      <Tabs
        label={`${name}: view`}
        className="tpl__tabs"
        items={[
          {
            id: `tpl-${entry.slug}-ex-r`,
            label: "Rendered",
            content: (
              <div className="snippets prose tpl__pane" tabIndex={0} role="region" aria-label={`${name}, rendered`} data-example-pane="rendered">
                <p>Loading the example…</p>
              </div>
            ),
          },
          {
            id: `tpl-${entry.slug}-ex-m`,
            label: "Markdown",
            content: (
              <pre className="md" tabIndex={0} aria-label={`${name}, Markdown`}>
                <code data-example-pane="markdown">Loading the example…</code>
              </pre>
            ),
          },
        ]}
      />
    </div>
  );
}

function Viewer({ entry, inline }: { entry: GalleryEntry; inline: boolean }) {
  const h = `tpl-h-${entry.slug}`;
  return (
    <article className="tpl" id={entry.id} aria-labelledby={h} {...(inline ? {} : { "data-template-src": entry.template.views })}>
      <a className="tpl__back" href="#templates">
        <span aria-hidden="true">←</span> All templates
      </a>
      <header className="tpl__head">
        <h3 id={h} tabIndex={-1}>
          <Badge tone="file">{entry.fileName}</Badge>
        </h3>
        <p className="tpl__meta">
          <span>{entry.phase}</span>
          <span>
            Goes in <code className="file">{entry.path}</code>
          </span>
          <span className="tpl__lines tpl__lines--template">{entry.template.lineCount} lines</span>
          {entry.example ? <span className="tpl__lines tpl__lines--example">{entry.example.lineCount} lines</span> : null}
        </p>
        {entry.example ? <ExampleSwitch src={entry.example.views} folder={entry.example.folder} githubUrl={entry.example.githubUrl} /> : null}
      </header>
      <TemplateView entry={entry} inline={inline} />
      {entry.example ? <ExampleView entry={entry} /> : null}
    </article>
  );
}

export function Templates({ entries }: { entries: GalleryEntry[] }) {
  return (
    <section className="section templates" id="templates" aria-labelledby="templates-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="templates-h">Copy a template</h2>
          <p className="lede">Every template in the kit, exactly as it ships. Read it, copy it or download the file.</p>
        </div>
        <div className="frame gallery fill">
          <nav className="gallery__list" aria-label="Templates">
            <ul role="list">
              {entries.map((e) => (
                <li key={e.slug}>
                  <a className="gallery__item" href={e.href} data-file={e.fileName}>
                    <span className="gallery__name">
                      <Badge tone="file">{e.fileName}</Badge>
                      <span className="gallery__phase">{e.phase}</span>
                    </span>
                    <span className="gallery__why">{e.why.map((p) => p.value).join("")}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="gallery__views">
            {entries.map((e, i) => (
              <Viewer entry={e} inline={i === 0} key={e.slug} />
            ))}
          </div>
        </div>
      </div>
      <TemplatesNav />
    </section>
  );
}
