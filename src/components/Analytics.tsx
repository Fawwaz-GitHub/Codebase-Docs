"use client";

import { useEffect } from "react";
import { EVENTS_ON, eventOf, TRIGGER, type EventName } from "@/content/analytics";

type VaQueue = ((...args: unknown[]) => void) & { q?: unknown[] };
declare global {
  interface Window {
    va?: VaQueue;
    vaq?: unknown[];
  }
}

const SCRIPT = "/_vercel/insights/script.js";

/**
 * Spec 014, ADR-0003: Vercel Web Analytics, cookieless, served from the site's own domain. Loads only in a production
 * build on Vercel (`enabled`); nothing in dev, tests or previews. Page views come from the script itself. Custom events
 * (EVENTS_ON) go from one delegated listener reading data-track attributes, so sections never import analytics code.
 * No cookies, no storage, no ids are written here.
 */
export function Analytics({ enabled, eventsOn = EVENTS_ON }: { enabled: boolean; eventsOn?: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    // the same queue stub and deferred script @vercel/analytics' inject() writes
    if (!window.va) {
      window.va = (...args: unknown[]) => {
        (window.vaq = window.vaq || []).push(args);
      };
    }
    if (!document.head.querySelector(`script[src="${SCRIPT}"]`)) {
      const script = document.createElement("script");
      script.src = SCRIPT;
      script.defer = true;
      document.head.appendChild(script);
    }
    if (!eventsOn) return;
    const handlers = (["click", "change", "site:copied"] as const).map((type) => {
      const handler = (e: Event) => {
        const el = e.target instanceof Element ? e.target.closest("[data-track]") : null;
        const event = el ? eventOf(el) : null;
        if (!event || TRIGGER[event.name as EventName] !== type) return;
        if (type === "change" && !(el instanceof HTMLInputElement && el.checked)) return;
        window.va?.("event", { name: event.name, data: event.data });
      };
      document.addEventListener(type, handler, true);
      return [type, handler] as const;
    });
    return () => handlers.forEach(([type, handler]) => document.removeEventListener(type, handler, true));
  }, [enabled, eventsOn]);
  return null;
}
