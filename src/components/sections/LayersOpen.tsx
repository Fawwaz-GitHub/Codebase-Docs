"use client";

import { useEffect } from "react";

const DESKTOP = "(min-width: 1024px)";

/**
 * From 1024px the five layers are a diagram, not an accordion (spec 006): every <details> is open and its summary
 * no longer closes it, the same as taste's FAQ. CSS already shows the content without JS; this keeps `open` (and
 * so what screen readers announce) true to what is shown. Below 1024 the server's state (layer 1 open) comes back.
 */
export function LayersOpen() {
  useEffect(() => {
    const media = window.matchMedia(DESKTOP);
    const all = () => Array.from(document.querySelectorAll<HTMLDetailsElement>("#layers .layer__d"));
    const sync = () => all().forEach((d, i) => (d.open = media.matches || (d.dataset.userOpen ? d.dataset.userOpen === "1" : i === 0)));
    const onClick = (e: Event) => {
      const summary = (e.target as Element).closest("#layers .layer__sum");
      if (!summary) return;
      if (media.matches) {
        e.preventDefault();
        return;
      }
      const d = summary.parentElement as HTMLDetailsElement;
      d.dataset.userOpen = d.open ? "0" : "1";
    };
    sync();
    media.addEventListener("change", sync);
    document.addEventListener("click", onClick);
    return () => {
      media.removeEventListener("change", sync);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
