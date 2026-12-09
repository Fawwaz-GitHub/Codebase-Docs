import { GUIDE_PATH } from "./kit/parse-guide";
import { LICENSE_PATH } from "./kit/parse-skill";
import type { KitContent } from "./kit/schema";

/*
 * Spec 013: the close and footer. This site's own facts live here (they aren't the kit's); every kit fact and link is
 * built from kitContent at the pinned commit, so nothing about the kit is typed by hand.
 */

/** This site's repo: public, its default branch followed through HEAD (it has no `main` yet; HEAD survives the rename). */
export const SITE_REPO_URL = "https://github.com/Fawwaz-GitHub/Codebase-Docs";

export const SITE = {
  projectMdUrl: `${SITE_REPO_URL}/blob/HEAD/PROJECT.md`,
  maker: { name: "Mohammed Fawwaz", url: "https://fawwaz.co.in" },
  close: { heading: "Give your agent the context it's missing.", action: "Install the skill", actionHref: "#install" },
  lede: "Markdown docs that give AI agents context.",
  /** Taste house rule 1: licence credits in one footer line. The icons are lucide's (public/icons/icons-credits.json). */
  credits: { label: "Icons: Lucide (ISC)", url: "https://lucide.dev" },
} as const;

export type ClosingLink = { label: string; href: string };

export type ClosingData = {
  heading: string;
  line: string;
  action: ClosingLink;
  star: ClosingLink;
  lede: string;
  kitLinks: ClosingLink[];
  version: { label: string; href: string | null };
  projectMd: { href: string };
  maker: ClosingLink;
  credits: ClosingLink;
};

const words = (s: string) => s.trim().split(/\s+/).length;

/** Everything the close and footer show, checked against the taste recipe's limits; throws on a missing kit doc. */
export function closingData(content: KitContent): ClosingData {
  const { kit, docs, folders, kitRelease } = content;
  const doc = (p: string) => {
    const found = docs.find((d) => d.path === p);
    if (!found) throw new Error(`close and footer (spec 013): ${p} isn't in the kit's docs list (KIT_DOCS)`);
    return found.url;
  };
  if (words(SITE.close.heading) > 8) throw new Error("close (spec 013): the h2 is over 8 words (close-type)");
  if (words(SITE.lede) > 8) throw new Error("footer (spec 013): the lede is over 8 words (footer-columns)");
  const tag = `v${kit.version}`;
  if (kitRelease && kitRelease.tag !== tag) {
    throw new Error(`footer (spec 013): the release found (${kitRelease.tag}) isn't the pinned version ${tag}`);
  }
  return {
    heading: SITE.close.heading,
    line: `Free and open source, ${kit.license} licensed.`,
    action: { label: SITE.close.action, href: SITE.close.actionHref },
    star: { label: "Star on GitHub", href: kit.repoUrl },
    lede: SITE.lede,
    kitLinks: [
      { label: "Guide", href: doc(GUIDE_PATH) },
      { label: "Templates", href: folders.templates },
      { label: "Examples", href: folders.examples },
      { label: "GitHub", href: kit.repoUrl },
      { label: `${kit.license} License`, href: doc(LICENSE_PATH) },
    ],
    version: { label: `Kit version ${tag}`, href: kitRelease?.url ?? null },
    projectMd: { href: SITE.projectMdUrl },
    maker: { label: `Made by ${SITE.maker.name}`, href: SITE.maker.url },
    credits: { label: SITE.credits.label, href: SITE.credits.url },
  };
}
