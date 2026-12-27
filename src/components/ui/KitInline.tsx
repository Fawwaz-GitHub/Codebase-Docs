import type { ReactNode } from "react";
import type { Inline } from "@/content/kit/schema";

/** Kit text as inline runs: code spans are file names or commands (mono, `code.file`), the rest plain text. */
export function KitInline({ inline }: { inline: Inline }) {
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
