"use client";

/** The filled examples' prebuilt views (spec 008), fetched once per file and shared by the switch and Copy. */
import type { ExampleView } from "@/content/kit/kit-files";

const cache = new Map<string, Promise<ExampleView>>();

export function loadExampleView(src: string): Promise<ExampleView> {
  let view = cache.get(src);
  if (!view) {
    view = fetch(src).then((r) => {
      if (!r.ok) throw new Error(`${src}: ${r.status}`);
      return r.json() as Promise<ExampleView>;
    });
    view.catch(() => cache.delete(src)); // a failed load can be tried again
    cache.set(src, view);
  }
  return view;
}
