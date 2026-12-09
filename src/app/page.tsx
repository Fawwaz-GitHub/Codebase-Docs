import { BeforeAfter } from "@/components/sections/BeforeAfter";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { FIVE_LAYERS, Layers } from "@/components/sections/Layers";
import { Problem, PROBLEM_CARDS } from "@/components/sections/Problem";
import { kitContent } from "@/content";
import { getStarCount } from "@/content/github";
import { BEFORE_AFTER } from "@/content/before-after";
import { canClaimReal, checkBeforeAfter, loadDemo } from "@/content/demo";
import { heroTree } from "@/content/hero";
import { assertKitPaths } from "@/content/kit-paths";
import { assertLayers } from "@/content/layers";
import { templateHref } from "@/content/template-href";
import { templateNavGroups } from "@/content/templates-nav";
import { toolsData, unverifiedClaims } from "@/content/tools";
import { Tools } from "@/components/sections/Tools";
import { Faq } from "@/components/sections/Faq";
import { faqData, uncheckedFaq } from "@/content/faq";
import { Closing } from "@/components/sections/Closing";
import { closingData } from "@/content/site";

/*
 * The one page. It composes the sections in src/components/sections/ (one file each)
 * and passes each one its data from kitContent: never read kit/ here.
 *
 * Order (spec 001 + the taste deal in DESIGN.md):
 *   Header (built, spec 002) · Hero (built, spec 003, collage) · Why (built, spec 004) · Before/after (built, spec 005) · Layers (built, spec 006) · Tools (built, spec 011) · FAQ (built, spec 012; moves after Install at the kit bump) · Kit · Picker · Templates
 *   · Jobs · Install · FAQ · then, after </main>, Close + Footer (built, spec 013: one footer.closing, close-type + footer-columns)
 */
export default async function Home() {
  // build time only (static export); null on any failure, never breaks the build (spec 002)
  const stars = await getStarCount();
  // file names the site's own copy names must still be in the kit, or the build fails (spec 004)
  assertKitPaths(kitContent, PROBLEM_CARDS, "the problem section (#why)");
  // the maintainer's real outputs (public/demo/) and annotations; placeholders until they exist (spec 005)
  const demo = loadDemo();
  checkBeforeAfter(demo, BEFORE_AFTER, kitContent);
  // the five layers' names, order and files must match the kit's guide §4 (spec 006)
  assertLayers(kitContent, FIVE_LAYERS);
  // every tool's file must still be in the kit's file guide; the claims' sources are checked by hand before launch (spec 011)
  const tools = toolsData(kitContent);
  const unverified = unverifiedClaims();
  if (unverified.length) console.warn(`tools (#tools): ${unverified.length} claim(s) not verified yet (src/content/tools.ts):\n  ${unverified.join("\n  ")}`);
  // the FAQ's sources, file names, license and lengths are checked against the kit; unchecked answers are listed (spec 012)
  const faq = faqData(kitContent);
  const unchecked = uncheckedFaq();
  if (unchecked.length) console.warn(`faq (#faq): ${unchecked.length} answer(s) to check (src/content/faq.ts):\n  ${unchecked.join("\n  ")}`);
  // the close and footer: kit links at the pinned commit, the pinned version (never the latest release) (spec 013)
  const closing = closingData(kitContent);
  return (
    <>
      <Header stars={stars} templateGroups={templateNavGroups(kitContent)} />
      <main id="top" data-kit-version={kitContent.kit.version}>
        <Hero
          files={heroTree(kitContent)}
          skillSteps={kitContent.skillSteps}
          version={kitContent.kit.version}
          license={kitContent.kit.license}
          repoUrl={kitContent.kit.repoUrl}
        />
        <Problem templateHrefs={Object.fromEntries(kitContent.templates.map((t) => [t.slug, templateHref(t.fileName)]))} />
        <BeforeAfter demo={demo} data={BEFORE_AFTER} claimReal={canClaimReal(demo, BEFORE_AFTER)} />
        <Layers layers={FIVE_LAYERS} guideUrl={kitContent.layers.url} />
        <Tools data={tools} />
        <Faq data={faq} />
      </main>
      <Closing data={closing} />
    </>
  );
}
