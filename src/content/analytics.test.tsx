// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Analytics } from "@/components/Analytics";
import { Closing } from "@/components/sections/Closing";
import { checkEvent, EVENTS_ON, eventOf, trackAttrs } from "./analytics";
import { loadKitContent } from "./kit/load";
import { closingData } from "./site";
import path from "node:path";

/* Spec 014, ADR-0003: cookieless page views now (Hobby); four events wired and off until Pro. */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("the event rules", () => {
  it("accepts only the four events with their allowed values", () => {
    expect(checkEvent("install", { from: "hero" })).toEqual({ name: "install", data: { from: "hero" } });
    expect(checkEvent("picker_select", { field: "phase", value: "launch" })).not.toBeNull();
    expect(checkEvent("template_copy", { template: "AGENTS.md" })).not.toBeNull();
    expect(checkEvent("install", { from: "nowhere" })).toBeNull();
    expect(checkEvent("install", { from: "hero", email: "a@b.example" })).toBeNull();
    expect(checkEvent("template_copy", { template: "https://example.com/x.md" })).toBeNull();
    expect(checkEvent("pageview", {})).toBeNull();
    expect(() => trackAttrs("github", { from: "sidebar" })).toThrow(/isn't an allowed event/);
  });

  it("is off until the plan records events (Hobby, maintainer 2026-12-10)", () => {
    expect(EVENTS_ON).toBe(false);
  });

  it("marks the close's button and star link", () => {
    const kit = loadKitContent(path.resolve(__dirname, "../../kit"));
    const html = renderToStaticMarkup(<Closing data={closingData(kit)} />);
    expect(html).toContain('data-track="install" data-track-from="close"');
    expect(html).toContain('data-track="github" data-track-from="close"');
    expect(html).toContain('data-track="github" data-track-from="footer"');
  });
});

describe("<Analytics>", () => {
  let host: HTMLDivElement;
  let root: Root;
  const sent: unknown[][] = [];

  beforeEach(() => {
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    delete window.va;
    delete window.vaq;
    sent.length = 0;
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => act(() => root.unmount()));

  const mount = (props: { enabled: boolean; eventsOn?: boolean }) => act(() => root.render(<Analytics {...props} />));
  const spy = () => {
    window.va = (...args: unknown[]) => void sent.push(args);
  };
  const el = (html: string) => {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
    return wrap.firstElementChild as HTMLElement;
  };

  it("loads nothing outside production", async () => {
    await mount({ enabled: false, eventsOn: true });
    expect(document.querySelector('script[src="/_vercel/insights/script.js"]')).toBeNull();
    expect(window.va).toBeUndefined();
  });

  it("loads the same-origin script once in production, and writes no cookie or storage", async () => {
    await mount({ enabled: true });
    await mount({ enabled: true });
    expect(document.querySelectorAll('script[src="/_vercel/insights/script.js"]')).toHaveLength(1);
    el(`<a href="#install" ${Object.entries(trackAttrs("install", { from: "hero" })).map(([k, v]) => `${k}="${v}"`).join(" ")}>Install</a>`).click();
    expect(document.cookie).toBe("");
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it("sends no events while they're off", async () => {
    spy();
    await mount({ enabled: true, eventsOn: false });
    el('<a href="#install" data-track="install" data-track-from="hero">Install</a>').click();
    expect(sent).toEqual([]);
  });

  it("sends the allowed events once they're on, and nothing else", async () => {
    spy();
    await mount({ enabled: true, eventsOn: true });
    const link = el('<a href="#install" data-track="install" data-track-from="hero"><span>Install</span></a>');
    (link.firstElementChild as HTMLElement).click();
    el('<a href="#x" data-track="install" data-track-from="nowhere">Bad</a>').click();
    el('<a href="#x">Plain</a>').click();

    const radio = el('<input type="radio" name="phase" value="launch" data-track="picker_select" data-track-field="phase" data-track-value="launch">') as HTMLInputElement;
    radio.checked = true;
    radio.dispatchEvent(new Event("change", { bubbles: true }));

    const copy = el('<button data-track="template_copy" data-track-template="AGENTS.md">Copy</button>');
    copy.click(); // a click alone isn't a copy
    copy.dispatchEvent(new CustomEvent("site:copied", { bubbles: true }));

    expect(sent).toEqual([
      ["event", { name: "install", data: { from: "hero" } }],
      ["event", { name: "picker_select", data: { field: "phase", value: "launch" } }],
      ["event", { name: "template_copy", data: { template: "AGENTS.md" } }],
    ]);
  });

  it("reads an element's event from its attributes", () => {
    expect(eventOf(el('<a data-track="github" data-track-from="footer">x</a>'))).toEqual({ name: "github", data: { from: "footer" } });
    expect(eventOf(el("<a>x</a>"))).toBeNull();
  });
});
