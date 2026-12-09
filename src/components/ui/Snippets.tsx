import type { Root } from "mdast";
import { snippetsHtml } from "@/content/html/snippets";

/**
 * Renders kit or maintainer Markdown (mdast, parsed at build time) as safe HTML (src/content/html/snippets.ts):
 * raw HTML is shown as text, never injected; links keep only their text. Headings start at h4.
 */
export function Snippets({ tree, label, className = "snippets" }: { tree: Root; label: string; className?: string }) {
  return <div className={className} tabIndex={0} role="region" aria-label={label} dangerouslySetInnerHTML={{ __html: snippetsHtml(tree) }} />;
}
