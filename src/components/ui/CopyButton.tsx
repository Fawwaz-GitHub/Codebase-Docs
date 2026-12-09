"use client";

import { useEffect, useRef, useState } from "react";
import { loadExampleView } from "@/components/ui/example-views";

/**
 * Copies `text` to the clipboard. Announces "Copied" politely for 2s.
 * If the clipboard is blocked it says so; the code stays selectable either way.
 */
export function CopyButton({
  text = "",
  src,
  label = "Copy",
  variant = "secondary",
  size = "sm",
}: {
  /** The exact text to copy. */
  text?: string;
  /** Or a prebuilt example view to load and copy the `text` of (spec 008). */
  src?: string;
  label?: string;
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(src ? (await loadExampleView(src)).text : text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <>
      <button type="button" className={`btn btn--${variant}${size === "sm" ? " btn--sm" : ""}`} onClick={copy}>
        {status === "copied" ? "Copied" : status === "failed" ? "Select to copy" : label}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "copied" ? "Copied to clipboard" : status === "failed" ? "Copy failed; select the text instead" : ""}
      </span>
    </>
  );
}
