"use client";

import { useEffect } from "react";

const DESKTOP = "(min-width: 1024px)";

/**
 * Spec 012. From 1024 the FAQ shows every answer (taste's FAQ: CSS shows them without JS); this keeps each
 * <details> `open`, so screen readers hear what is shown, and a summary can't close it. Below 1024 it's an
 * accordion: rows the visitor opened stay open, the rest close, and a #faq-<id> link opens its row.
 */
export function FaqOpen() {
  useEffect(() => {
    const media = window.matchMedia(DESKTOP);
    const rows = () => Array.from(document.querySelectorAll<HTMLDetailsElement>("#faq .faq-list > details"));
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const row = id.startsWith("faq-") ? document.getElementById(id) : null;
      if (row instanceof HTMLDetailsElement) row.dataset.userOpen = "1";
    };
    const sync = () => rows().forEach((d) => (d.open = media.matches || d.dataset.userOpen === "1"));
    const onClick = (e: Event) => {
      const summary = (e.target as Element).closest("#faq .faq__sum");
      if (!summary) return;
      if (media.matches) {
        e.preventDefault();
        return;
      }
      const d = summary.parentElement as HTMLDetailsElement;
      d.dataset.userOpen = d.open ? "0" : "1";
    };
    const onHash = () => {
      fromHash();
      sync();
    };
    onHash();
    media.addEventListener("change", sync);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
