"use client";

import { useEffect } from "react";
import { loadExampleView } from "@/components/ui/example-views";

const DESKTOP = "(min-width: 1024px)";

/**
 * The gallery's JS layer (spec 008). The links and CSS `:target` already work without it; this keeps the page
 * from jumping: picking a template sets the hash (a history entry, so Back returns), keeps the scroll on a
 * desktop (the viewer is beside the list) or brings the section top into view on a phone, moves focus to the
 * viewer's heading, and marks the current template in the list. Renders nothing.
 */
export function TemplatesNav() {
  useEffect(() => {
    const section = document.getElementById("templates");
    if (!section) return;
    const items = [...section.querySelectorAll<HTMLAnchorElement>(".gallery__item")];

    const shown = (): HTMLElement | null => {
      const id = decodeURIComponent(location.hash.slice(1));
      const target = id.startsWith("templates/") ? document.getElementById(id) : null;
      if (target && section.contains(target)) return target;
      return matchMedia(DESKTOP).matches ? section.querySelector<HTMLElement>(".tpl") : null;
    };
    // a viewer whose views aren't in the page is filled from its prebuilt views the first time it's shown
    const fill = (article: HTMLElement | null) => {
      const src = article?.dataset.templateSrc;
      if (!article || !src || article.dataset.filled) return;
      article.dataset.filled = "loading";
      loadExampleView(src).then(
        (view) => {
          article.querySelector('[data-template-pane="rendered"]')!.innerHTML = view.rendered;
          article.querySelector('[data-template-pane="markdown"]')!.innerHTML = view.markdown;
          article.dataset.filled = "true";
        },
        () => {
          article.classList.add("tpl--failed"); // CSS shows the GitHub link in place of "Loading"
          delete article.dataset.filled;
        },
      );
    };
    const mark = () => {
      fill(shown());
      const current = shown()?.id;
      for (const a of items) {
        if (`templates/${a.dataset.file}` === current) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      }
    };

    const go = (hash: string, focus: boolean) => {
      const y = window.scrollY;
      location.hash = hash; // updates :target and adds a history entry
      if (matchMedia(DESKTOP).matches) window.scrollTo(0, y);
      else section.scrollIntoView({ block: "start" });
      mark();
      if (focus) shown()?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a.gallery__item, a.tpl__back");
      if (!link || !section.contains(link)) return;
      event.preventDefault();
      const hash = link.getAttribute("href") ?? "#templates";
      if (link.classList.contains("tpl__back")) {
        // back to the list: focus the template you came from
        const from = shown()?.id.slice("templates/".length) ?? "";
        go(hash, false);
        section.querySelector<HTMLAnchorElement>(`.gallery__item[data-file="${CSS.escape(from)}"]`)?.focus({ preventScroll: true });
        return;
      }
      go(hash, true);
    };

    section.addEventListener("click", onClick);
    window.addEventListener("hashchange", mark);
    const mq = matchMedia(DESKTOP);
    mq.addEventListener("change", mark);
    mark();
    return () => {
      section.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", mark);
      mq.removeEventListener("change", mark);
    };
  }, []);
  return null;
}
