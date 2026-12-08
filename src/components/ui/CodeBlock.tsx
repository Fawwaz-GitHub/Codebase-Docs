import { CopyButton } from "./CopyButton";

/**
 * A command or file shown as code, with a copy button. Server Component; only the button hydrates.
 * Lines never wrap (a command is never broken mid-token); the block scrolls sideways instead.
 * `code` must come verbatim from the kit (src/content) or the kit README; never retype it.
 */
export function CodeBlock({
  code,
  title,
  language,
  copyLabel,
}: {
  code: string;
  /** Shown in the bar, e.g. a file name ("AGENTS.md") or "Terminal". Rendered in mono. */
  title?: string;
  /** For screen readers and future highlighting, e.g. "bash", "markdown". */
  language?: string;
  copyLabel?: string;
}) {
  return (
    <figure className="card m-0 gap-0 overflow-hidden p-0">
      <figcaption className="flex items-center justify-between gap-4 border-b border-line px-4 py-2">
        <span className="mono t-small muted">{title ?? language ?? ""}</span>
        <CopyButton text={code} label={copyLabel} />
      </figcaption>
      <pre className="mono m-0 overflow-x-auto p-4 whitespace-pre" tabIndex={0} aria-label={title ? `${title} code` : "Code"}>
        <code data-language={language}>{code}</code>
      </pre>
    </figure>
  );
}
