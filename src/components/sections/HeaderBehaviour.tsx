"use client";

import { useEffect } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Adds to the taste nav (spec 002) what system.js doesn't do:
 * - `data-scrolled` on the header once the page has scrolled (the hairline shows; CSS in globals.css),
 * - `aria-current="location"` on the link of the section under the header (IntersectionObserver),
 * - `data-keyboard` on <html> while moving by Tab, so focus scrolls into view at once,
 * - while the phone sheet is open (system.js sets `.is-open`): focus trapped in the header, main/footer inert.
 * Renders nothing. Everything it sets up is removed on unmount.
 */
export function HeaderBehaviour({ sectionIds }: { sectionIds: readonly string[] }) {
  useEffect(() => {
    const header = document.getElementById("site-header");
    if (!header) return;
    const cleanups: (() => void)[] = [];

    // --- current section -------------------------------------------------------------
    const links = [...header.querySelectorAll<HTMLAnchorElement>("[data-nav-section]")];
    // looked up on every check, so a section rendered later (or re-rendered) is still found
    const findSections = () =>
      sectionIds.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    const navHeight = () => header.getBoundingClientRect().height;
    const markCurrent = () => {
      // the section crossing the line just under the header; none while the hero is there
      const line = navHeight() + 1;
      const current = findSections().find((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= line && r.bottom > line;
      });
      for (const a of links) {
        if (current && a.dataset.navSection === current.id) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    };
    // --- scrolled hairline (+ a cheap current-section check once a frame while scrolling) ------
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        header.toggleAttribute("data-scrolled", window.scrollY > 8);
        markCurrent();
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    });

    const sections = findSections();
    if (sections.length && "IntersectionObserver" in window) {
      let io: IntersectionObserver | null = null;
      const observe = () => {
        io?.disconnect();
        const top = Math.round(navHeight());
        // a 2px band just under the header: a section entering or leaving it changes the current link
        io = new IntersectionObserver(markCurrent, {
          rootMargin: `-${top}px 0px -${Math.max(0, window.innerHeight - top - 2)}px 0px`,
        });
        findSections().forEach((s) => io!.observe(s));
      };
      observe();
      markCurrent();
      window.addEventListener("resize", observe);
      window.addEventListener("hashchange", markCurrent);
      cleanups.push(() => {
        io?.disconnect();
        window.removeEventListener("resize", observe);
        window.removeEventListener("hashchange", markCurrent);
      });
    }

    // --- keyboard: Tab focus scrolls at once (smooth scroll is for link clicks, C6) ----------
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") root.setAttribute("data-keyboard", "");
    };
    const onPointer = () => root.removeAttribute("data-keyboard");
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer, true);
    cleanups.push(() => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer, true);
      root.removeAttribute("data-keyboard");
    });

    // --- phone sheet: focus trap + inert -------------------------------------------------
    const outside = () => [...document.querySelectorAll<HTMLElement>("body > main, body > footer")];
    const visibleFocusables = () =>
      [...header.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null || getComputedStyle(el).position === "fixed",
      );
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !header.classList.contains("is-open")) return;
      const items = visibleFocusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !header.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !header.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    const syncOpen = () => {
      const open = header.classList.contains("is-open");
      for (const el of outside()) el.inert = open;
    };
    const mo = new MutationObserver(syncOpen);
    mo.observe(header, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("keydown", onKeyDown);
    cleanups.push(() => {
      mo.disconnect();
      document.removeEventListener("keydown", onKeyDown);
      for (const el of outside()) el.inert = false;
    });

    return () => cleanups.forEach((fn) => fn());
  }, [sectionIds]);

  return null;
}
