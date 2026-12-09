import { CopyButton } from "./CopyButton";

/**
 * A command or file shown as code, with a copy button. Server Component; only the button hydrates.
 * From 640 a command never wraps and the block scrolls sideways; on a phone long lines wrap (a line scrolled out of
 * view reads as cut text), and Copy still copies the exact text.
 * `code` must come verbatim from the kit (src/content) or the kit README; never retype it.
 *
 * With a `title`, a slim bar names it (a file: "CLAUDE.md"). Without one, the command and Copy share one row: use
 * that where the words beside it already say where it runs ("Unzip it into…", "ask Claude:"); `label` then names
 * it for screen readers.
 */
export function CodeBlock({
  code,
  title,
  label,
  language,
  copyLabel,
  wrap = false,
}: {
  code: string;
  /** Shown in the bar, e.g. a file name ("AGENTS.md"). Rendered in mono. */
  title?: string;
  /** Accessible name when there's no title, e.g. "Terminal command". */
  label?: string;
  /** For screen readers and future highlighting, e.g. "bash", "markdown". */
  language?: string;
  copyLabel?: string;
  /** Wrap long lines at every width (prose such as a prompt). */
  wrap?: boolean;
}) {
  const pre = (
    <pre className={`mono codeblock__pre${wrap ? " is-wrapped" : ""}`} tabIndex={0} aria-label={title ? `${title} code` : (label ?? "Code")}>
      <code data-language={language}>{code}</code>
    </pre>
  );
  if (!title) {
    return (
      <figure className="card codeblock codeblock--inline">
        {pre}
        <div className="codeblock__copy">
          <CopyButton text={code} label={copyLabel} />
        </div>
      </figure>
    );
  }
  return (
    <figure className="card codeblock">
      <figcaption className="codeblock__bar">
        <span className="mono codeblock__title">{title}</span>
        <CopyButton text={code} label={copyLabel} />
      </figcaption>
      {pre}
    </figure>
  );
}
