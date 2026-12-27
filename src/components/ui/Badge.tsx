import type { ReactNode } from "react";

/**
 * `action`: the taste `.badge` (accent fill). One "current" or "new" state; use sparingly.
 * `neutral`: the taste `.pill` (card ground, line border). Labels, counts, file kinds.
 * `file`: a file or folder name: the taste `.badge` shape in JetBrains Mono with a line border and a
 * faint ink fill (DESIGN.md, the file-name badge; CSS in globals.css).
 */
export function Badge({ tone = "neutral", children }: { tone?: "action" | "neutral" | "file"; children: ReactNode }) {
  if (tone === "file") return <code className="badge badge--file">{children}</code>;
  return <span className={tone === "action" ? "badge" : "pill"}>{children}</span>;
}
