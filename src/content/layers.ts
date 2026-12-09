import { KitContentError } from "./kit/errors";
import { GUIDE_PATH } from "./kit/parse-guide";
import type { KitContent } from "./kit/schema";
import { kitPlaces } from "./kit-paths";

/** One layer as the site words it (spec 006): the question is site copy, the name and files are kit facts. */
export interface Layer {
  n: number;
  name: string;
  question: string;
  files: readonly string[];
  /** Shown beside the layer (layer 1 only). */
  callout?: string;
}

/**
 * Build-time check of the site's layers against the guide's table (spec 006): the same names in the same order,
 * each file in that layer's "Key files" cell and placed by selection.md. Throws KitContentError, so drift fails the build.
 */
export function assertLayers(content: KitContent, layers: readonly Layer[]): void {
  const kit = content.layers.items;
  if (layers.length !== kit.length) {
    throw new KitContentError(GUIDE_PATH, `the guide has ${kit.length} layers; the five-layers section shows ${layers.length}`);
  }
  layers.forEach((layer, i) => {
    const row = kit[i];
    if (layer.n !== row.n || layer.name !== row.name) {
      throw new KitContentError(GUIDE_PATH, `layer ${i + 1} is "${row.n}. ${row.name}" in the guide; the site shows "${layer.n}. ${layer.name}"`);
    }
    if (layer.files.length === 0) throw new KitContentError(GUIDE_PATH, `the site's "${layer.name}" layer lists no files`);
    for (const file of layer.files) {
      if (!row.files.includes(file)) {
        throw new KitContentError(GUIDE_PATH, `the site lists ${file} under "${layer.name}", but the guide's "${layer.name}" row doesn't (it has ${row.files.join(", ")})`);
      }
      if (!kitPlaces(content, file)) {
        throw new KitContentError("skills/codebase-docs/references/selection.md", `the "${layer.name}" layer names ${file}, but selection.md doesn't place a file there`);
      }
    }
  });
}
