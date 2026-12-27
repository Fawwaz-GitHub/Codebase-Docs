"use client";

import { useEffect, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";

export type ThemePref = "light" | "dark" | "system";

const THEME_COLOR: Record<"light" | "dark", string> = { light: "#f3f8f8", dark: "#071317" };
const EVENT = "themechange";
const query = () => window.matchMedia("(prefers-color-scheme: light)");

function readPref(): ThemePref {
  const p = document.documentElement.getAttribute("data-theme-pref");
  return p === "light" || p === "dark" ? p : "system";
}

/** Same rules as the pre-paint script in layout.tsx. */
function applyPref(pref: ThemePref) {
  const theme = pref === "system" ? (query().matches ? "light" : "dark") : pref;
  const root = document.documentElement;
  root.setAttribute("data-theme-pref", pref);
  root.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  try {
    if (pref === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", pref);
  } catch {
    // storage blocked (private mode): the choice lasts for this page only
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

// Interface glyphs (lucide shapes, ISC): sun, moon, monitor.
const OPTIONS: { value: ThemePref; label: string; glyph: ReactNode }[] = [
  {
    value: "light",
    label: "Light theme",
    glyph: icon(
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </>,
    ),
  },
  {
    value: "dark",
    label: "Dark theme",
    glyph: icon(<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />),
  },
  {
    value: "system",
    label: "System theme",
    glyph: icon(
      <>
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>,
    ),
  },
];

/**
 * Light / Dark / System (spec 002). A radio group: arrow keys move and select, one tab stop.
 * Server render has nothing checked (the choice lives in the browser); it syncs on hydration.
 */
export function ThemeToggle() {
  const pref = useSyncExternalStore(subscribe, readPref, () => null);

  // While on System, follow the OS live.
  useEffect(() => {
    const mq = query();
    const onChange = () => readPref() === "system" && applyPref("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = OPTIONS.findIndex((o) => o.value === (pref ?? "system"));
    const next = OPTIONS[(i + step + OPTIONS.length) % OPTIONS.length];
    applyPref(next.value);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)?.focus();
  }

  return (
    <div className="theme-toggle" role="radiogroup" aria-label="Colour theme" onKeyDown={onKeyDown}>
      {OPTIONS.map((o) => {
        const checked = (pref ?? "system") === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            data-value={o.value}
            aria-checked={pref === null ? false : checked}
            aria-label={o.label}
            title={o.label}
            tabIndex={checked ? 0 : -1}
            className="theme-toggle__option"
            onClick={() => applyPref(o.value)}
          >
            {o.glyph}
          </button>
        );
      })}
    </div>
  );
}
