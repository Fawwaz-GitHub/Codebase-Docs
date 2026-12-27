/*
 * Spec 014, ADR-0003: cookieless Vercel Web Analytics. Page views now (the project is on Hobby, maintainer 2026-12-10);
 * the four custom events are wired through data-track attributes but stay off until the plan records them.
 * Turn EVENTS_ON to true on Pro: nothing else changes.
 */
export const EVENTS_ON = false;

/** The only events and values ever sent: fixed names, the site's own places and the kit's own ids. No URLs, no typed text. */
export const EVENT_RULES = {
  install: { from: ["header", "hero", "close", "install"] },
  github: { from: ["header", "hero", "close", "footer"] },
  template_copy: { template: /^[A-Za-z0-9._-]+\.md$/ },
  picker_select: { field: ["type", "phase"], value: /^[a-z0-9-]+$/ },
} as const;

export type EventName = keyof typeof EVENT_RULES;
export type TrackEvent = { name: EventName; data: Record<string, string> };

/** The attributes a section puts on an element: data-track="install" data-track-from="hero". */
export function trackAttrs(name: EventName, data: Record<string, string>): Record<string, string> {
  const event = checkEvent(name, data);
  if (!event) throw new Error(`analytics (spec 014): ${name} ${JSON.stringify(data)} isn't an allowed event`);
  return { "data-track": name, ...Object.fromEntries(Object.entries(data).map(([k, v]) => [`data-track-${k}`, v])) };
}

export function checkEvent(name: string, data: Record<string, string>): TrackEvent | null {
  if (!(name in EVENT_RULES)) return null;
  const rules = EVENT_RULES[name as EventName] as Record<string, readonly string[] | RegExp>;
  const keys = Object.keys(data);
  if (keys.length !== Object.keys(rules).length) return null;
  for (const key of keys) {
    const rule = rules[key];
    const value = data[key] ?? "";
    if (!rule || value.length > 64) return null;
    if (rule instanceof RegExp ? !rule.test(value) : !rule.includes(value)) return null;
  }
  return { name: name as EventName, data };
}

/** Reads the event an element carries (its data-track-* attributes), or null when it carries none or a bad one. */
export function eventOf(el: Element): TrackEvent | null {
  const name = el.getAttribute("data-track");
  if (!name) return null;
  const data: Record<string, string> = {};
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith("data-track-")) data[attr.name.slice("data-track-".length)] = attr.value;
  }
  return checkEvent(name, data);
}

/** Which DOM event sends each analytics event: a copy only once it succeeded, a picker choice on change. */
export const TRIGGER: Record<EventName, "click" | "change" | "site:copied"> = {
  install: "click",
  github: "click",
  template_copy: "site:copied",
  picker_select: "change",
};
