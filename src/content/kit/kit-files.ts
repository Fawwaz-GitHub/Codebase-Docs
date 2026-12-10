import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { markdownViewHtml } from "../html/markdown-view";
import { snippetsHtml } from "../html/snippets";
import { KitContentError } from "./errors";
import { parseMarkdown } from "./markdown";
import { TEMPLATES_DIR } from "./parse-template";
import type { KitContent } from "./schema";

/** Where the downloadable copies are served from (spec 008): public/kit-files/ → /kit-files/. */
export const KIT_FILES_URL = "/kit-files";

/** The site path of a kit file's downloadable copy, e.g. "/kit-files/templates/AGENTS.md". */
export function kitFileHref(kitPath: string): string {
  return `${KIT_FILES_URL}/${kitPath.startsWith(`${TEMPLATES_DIR}/`) ? `templates/${kitPath.slice(TEMPLATES_DIR.length + 1)}` : kitPath}`;
}

/** A filled example's prebuilt views (spec 008): fetched when its switch is turned on, so the page doesn't carry them. */
export const exampleViewHref = (templateFileName: string): string => `${KIT_FILES_URL}/views/${templateFileName}.json`;

/**
 * A template's prebuilt views (spec 008, 2026-12-10): the gallery carries only the first template; the rest are
 * fetched when their viewer is opened, so the page doesn't lay out ten templates it shows one at a time.
 */
export const templateViewHref = (templateFileName: string): string => `${KIT_FILES_URL}/views/templates/${templateFileName}.json`;

/** What an example view file holds: the file's exact text (Copy) and its two views as escaped HTML. */
export interface ExampleView {
  text: string;
  rendered: string;
  markdown: string;
}

export function exampleView(body: string): ExampleView {
  return { text: body, rendered: snippetsHtml(parseMarkdown(body)), markdown: markdownViewHtml(body) };
}

/**
 * Copy every template and every filled example the gallery offers, byte for byte, into `outDir`
 * (public/kit-files, git-ignored). The folder is emptied first, so a template removed from the kit
 * leaves no stale download behind. Returns the kit paths it copied.
 */
export function writeKitFiles(content: KitContent, kitDir: string, outDir: string): string[] {
  rmSync(outDir, { recursive: true, force: true });
  const paths = [
    ...content.templates.map((t) => `${TEMPLATES_DIR}/${t.fileName}`),
    ...(content.examples ?? []).map((e) => e.path),
  ];
  for (const rel of paths) {
    const from = path.join(kitDir, rel);
    if (!existsSync(from)) throw new KitContentError(rel, "file not found in the kit");
    const to = path.join(outDir, kitFileHref(rel).slice(KIT_FILES_URL.length + 1));
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
  for (const t of content.templates) {
    const to = path.join(outDir, templateViewHref(t.fileName).slice(KIT_FILES_URL.length + 1));
    mkdirSync(path.dirname(to), { recursive: true });
    writeFileSync(to, JSON.stringify(exampleView(t.body)));
  }
  for (const ex of content.examples ?? []) {
    const to = path.join(outDir, exampleViewHref(ex.template).slice(KIT_FILES_URL.length + 1));
    mkdirSync(path.dirname(to), { recursive: true });
    writeFileSync(to, JSON.stringify(exampleView(ex.body)));
  }
  return paths;
}
