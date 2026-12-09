import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { ICONS } from "@/components/ui/icons";
import { Tabs } from "@/components/ui/Tabs";
import { markdownViewLines } from "@/content/html/markdown-view";
import type { HowItWorksJob, Principle } from "@/content/how-it-works";
import type { Inline } from "@/content/kit/schema";

/*
 * Spec 009, #how-it-works: the skill's three jobs as taste tabs, each on one of the kit's fictional examples. The
 * prompt, the files written and the excerpt are the kit's (README Examples table, the example files); the excerpt is
 * whole lines of a real file, highlighted like the gallery's Markdown view, in a .frame with the file's path on its bar
 * (not a second app-frame: the hero's window is the page's one). Without JS the three panels stack.
 */

/** Site copy where `backticks` mark a file name or code. */
function Ticks({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="file">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function KitInline({ inline }: { inline: Inline }) {
  return (
    <>
      {inline.map((part, i): ReactNode =>
        part.kind === "code" ? (
          <code key={i} className="file">
            {part.value}
          </code>
        ) : (
          <span key={i}>{part.value}</span>
        ),
      )}
    </>
  );
}

/** Lines of the excerpt a phone shows (CSS: .how__line:nth-child(n + 9)); the rest is one tap away. */
const PHONE_LINES = 8;

function Panel({ job }: { job: HowItWorksJob }) {
  const { excerpt } = job;
  const lineCount = excerpt.text.split("\n").length;
  return (
    <div className="grid how__panel">
      <div className="span-6 how__side">
        {/* The job's name shows here only without JS, when the panels stack with no tab row. */}
        <h3 className="how__job">
          <span className="how__job-name">{job.job}: </span>
          <KitInline inline={job.shows} />
        </h3>
        <div className="how__ask">
          <span className="how__label">You ask</span>
          <p className="how__prompt">{job.prompt}</p>
        </div>
        <ol className="how__steps">
          {job.steps.map((step) => (
            <li key={step.text}>
              <span>
                <Ticks text={step.text} />
              </span>
            </li>
          ))}
        </ol>
        <div className="how__files">
          <h4 className="how__label">Files written</h4>
          <ul className="how__filelinks" role="list">
            {job.files.map((file) => (
              <li key={file.path}>
                <a href={file.githubUrl} className="how__file">
                  <Badge tone="file">{file.path}</Badge>
                </a>
              </li>
            ))}
          </ul>
          {/* A phone lists the names as text: 44px links for ten files would take a screen; the example's link
              below opens them all. */}
          <p className="how__filenames">
            {job.files.map((file, i) => (
              <span key={file.path}>
                <code className="file">{file.path}</code>
                {i < job.files.length - 1 ? ", " : null}
              </span>
            ))}
          </p>
        </div>
        <a className="link how__full" href={job.treeUrl}>
          See the full example on GitHub
        </a>
      </div>
      <div className="span-6 how__out">
        <div className="frame how__term">
          <div className="how__bar">
            <span className="how__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <code className="file how__path">{excerpt.path}</code>
          </div>
          <pre className="md how__pre" tabIndex={0} aria-label={`${excerpt.path}, lines ${excerpt.startLine} to ${excerpt.startLine + excerpt.text.split("\n").length - 1}`}>
            {/* One block per line of the file, so a phone can show the first PHONE_LINES of them. With the tags
                removed, the lines joined by "\n" are the file's lines exactly (tested). */}
            <code
              dangerouslySetInnerHTML={{
                __html: markdownViewLines(excerpt.text)
                  .map((line) => `<span class="how__line">${line}\n</span>`)
                  .join(""),
              }}
            />
          </pre>
          {excerpt.moreLines > 0 || lineCount > PHONE_LINES ? (
            <div className="how__foot">
              <a className="how__more link" href={excerpt.githubUrl}>
                <span className="how__n-wide">{excerpt.moreLines}</span>
                <span className="how__n-phone">{excerpt.moreLines + Math.max(0, lineCount - PHONE_LINES)}</span>
                {` more lines in ${excerpt.path.split("/").pop()}`}
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function HowItWorks({ jobs, principles }: { jobs: HowItWorksJob[]; principles: Principle[] }) {
  return (
    <section className="section how" id="how-it-works" aria-labelledby="how-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="how-h">What the skill does</h2>
          <p>Three jobs, each shown on one of the kit&apos;s fictional example projects.</p>
        </div>
        <Tabs
          label="The skill's jobs"
          stackWithoutJs
          className="how__tabs"
          items={jobs.map((job) => ({ id: `how-${job.slug}`, label: job.job, content: <Panel job={job} /> }))}
        />
        <ul className="how__principles" role="list">
          {principles.map((p) => (
            <li key={p.text}>
              <svg className="ic ic-svg ic-20 how__icon" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[p.icon] }} />
              {p.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
