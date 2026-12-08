import type { ReactNode } from "react";

/**
 * `action`: the taste `.badge` (accent fill). One "current" or "new" state; use sparingly.
 * `neutral`: the taste `.pill` (card ground, line border). Labels, counts, file kinds.
 */
export function Badge({ tone = "neutral", children }: { tone?: "action" | "neutral"; children: ReactNode }) {
  return <span className={tone === "action" ? "badge" : "pill"}>{children}</span>;
}
