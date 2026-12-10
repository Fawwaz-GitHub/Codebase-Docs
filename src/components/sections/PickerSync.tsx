"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_PHASE, DEFAULT_TYPE, parseQuery } from "@/content/picker-query";

const noop = () => () => {};

/**
 * The picker's JS layer (spec 007): reads `?type=&phase=` on load and checks those radios, writes the query on
 * every change with history.replaceState (no history entry, the hash kept), and copies the checked answer as a
 * Markdown checklist. Without JS the radios and CSS still switch the answer; only copy is missing.
 */
export function PickerSync({ phaseIds, checklists }: { phaseIds: string[]; checklists: Record<string, string> }) {
  // false in the static HTML, true once hydrated: the copy button only exists where it can work
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [fallback, setFallback] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = () => {
    const type = document.querySelector<HTMLInputElement>('#picker input[name="type"]:checked')?.value ?? DEFAULT_TYPE;
    const phase = document.querySelector<HTMLInputElement>('#picker input[name="phase"]:checked')?.value ?? DEFAULT_PHASE;
    return { type, phase };
  };

  useEffect(() => {
    const form = document.querySelector<HTMLFormElement>("#picker .picker__controls");
    if (!form) return;
    if (location.search) {
      const { type, phase } = parseQuery(location.search, phaseIds);
      const t = document.getElementById(`pk-type-${type}`) as HTMLInputElement | null;
      const p = document.getElementById(`pk-phase-${phase}`) as HTMLInputElement | null;
      if (t) t.checked = true;
      if (p) p.checked = true;
    }
    const onChange = () => {
      const { type, phase } = current();
      const url = new URL(location.href);
      url.searchParams.set("type", type);
      url.searchParams.set("phase", phase);
      history.replaceState(history.state, "", url);
      setFallback("");
      setStatus("idle");
    };
    form.addEventListener("change", onChange);
    return () => {
      form.removeEventListener("change", onChange);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [phaseIds]);

  async function copy() {
    const { type, phase } = current();
    const text = checklists[`${type}:${phase}`] ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      setFallback("");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("failed");
      setFallback(text);
    }
  }

  return (
    <div className="picker__copy">
      {ready ? (
        <button type="button" className="btn btn--secondary" onClick={copy}>
          {status === "copied" ? "Copied" : status === "failed" ? "Couldn't copy: select the text below" : "Copy as checklist"}
        </button>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {status === "copied" ? "Checklist copied to the clipboard" : status === "failed" ? "Copy failed; the checklist is in the text box below" : ""}
      </span>
      {fallback ? (
        <textarea className="picker__fallback" readOnly value={fallback} rows={8} aria-label="Checklist (Markdown)" onFocus={(e) => e.currentTarget.select()} />
      ) : null}
    </div>
  );
}
