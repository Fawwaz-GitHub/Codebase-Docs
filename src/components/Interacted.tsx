"use client";

import { useEffect } from "react";

/**
 * Marks a section `data-picked` on the first click, key press or change inside it, so the sections' shown-panel
 * fades (picker rows, gallery viewer, the how-it-works and install tabs) run only after a visitor acts there,
 * never when the browser first renders the section as it nears the screen (taste: nothing fades in on scroll;
 * spec 014, 2026-12-10). Renders nothing; without JS nothing fades, as before.
 */
export function Interacted() {
  useEffect(() => {
    const mark = (event: Event) => {
      const section = (event.target as Element | null)?.closest?.("main > section");
      if (section && !section.hasAttribute("data-picked")) section.setAttribute("data-picked", "");
    };
    const kinds = ["click", "keydown", "change"] as const;
    for (const k of kinds) document.addEventListener(k, mark, true);
    return () => {
      for (const k of kinds) document.removeEventListener(k, mark, true);
    };
  }, []);
  return null;
}
