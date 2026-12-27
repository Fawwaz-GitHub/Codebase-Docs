"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { loadExampleView } from "@/components/ui/example-views";

const noop = () => () => {};

/**
 * "Show filled example" (spec 008). The page carries only the templates; turning the switch on loads the example's
 * prebuilt views (/kit-files/views/<template>.json, our own escaped HTML from the build) into its panes, and CSS
 * (:has(:checked)) swaps the template's view for the example's. Without JS there is no switch: a link opens the
 * example on GitHub instead.
 */
export function ExampleSwitch({ src, folder, githubUrl }: { src: string; folder: string; githubUrl: string }) {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [state, setState] = useState<"idle" | "loading" | "shown" | "failed">("idle");
  const label = useRef<HTMLLabelElement>(null);

  async function toggle(on: boolean) {
    if (!on || state === "shown") return;
    const article = label.current?.closest(".tpl");
    if (!article) return;
    setState("loading");
    try {
      const view = await loadExampleView(src);
      article.querySelector('[data-example-pane="rendered"]')!.innerHTML = view.rendered;
      article.querySelector('[data-example-pane="markdown"]')!.innerHTML = view.markdown;
      setState("shown");
    } catch {
      setState("failed");
    }
  }

  if (!ready) {
    return (
      <a className="tpl__from link" href={githubUrl}>
        See a filled example from {folder}
      </a>
    );
  }
  return (
    <label className="tpl__switch" ref={label}>
      <input type="checkbox" role="switch" onChange={(e) => toggle(e.currentTarget.checked)} />
      <span>Show filled example</span>
      <span className="tpl__from">
        from <code className="file">{folder}</code>
      </span>
      <span className="sr-only" aria-live="polite">
        {state === "loading" ? "Loading the example" : state === "failed" ? "The example didn't load; it's on GitHub" : ""}
      </span>
    </label>
  );
}
