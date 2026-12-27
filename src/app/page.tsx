import { BeforeAfter } from "@/components/sections/BeforeAfter";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { FIVE_LAYERS, Layers } from "@/components/sections/Layers";
import { Problem, PROBLEM_CARDS } from "@/components/sections/Problem";
import { Statement } from "@/components/sections/Statement";
import { statementFrom } from "@/content/statement";
import { kitContent } from "@/content";
import { getStarCount } from "@/content/github";
import { BEFORE_AFTER } from "@/content/before-after";
import { canClaimReal, checkBeforeAfter, loadDemo } from "@/content/demo";
import { heroExample, heroTree } from "@/content/hero";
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
import { Picker } from "@/components/sections/Picker";
import { pickerData } from "@/content/picker";
import { Templates } from "@/components/sections/Templates";
import { galleryData } from "@/content/gallery";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { howItWorksData } from "@/content/how-it-works";
import { Install } from "@/components/sections/Install";
import { installData } from "@/content/install";
import { Interacted } from "@/components/Interacted";

/*
 * The one page. It composes the sections in src/components/sections/ (one file each)
 * and passes each one its data from kitContent: never read kit/ here.
 *
 * Order (spec 001 + the taste deal in DESIGN.md):
 *   Header (spec 002) · Hero (spec 003, collage) · Why (spec 004) · Before/after (spec 005) · Layers (spec 006)
 *   · Picker (spec 007) · Templates (spec 008) · How it works (spec 009) · Tools (spec 011, T2: before Install)
 *   · Install (spec 010) · FAQ (spec 012, F5: after Install once it's mounted) · then, after </main>, Close + Footer
 *   (spec 013: one footer.closing, close-type + footer-columns). Picker to Install mounted with kit v0.2.0.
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
  // the kit-v0.2.0 sections: each fails the build if the kit's tables, examples or release asset are missing (specs 007–010)
  const picker = pickerData(kitContent);
  const gallery = galleryData(kitContent);
  const how = howItWorksData(kitContent);
  const install = installData(kitContent);
  return (
    <>
      <Header stars={stars} templateGroups={templateNavGroups(kitContent)} />
      <main id="top" data-kit-version={kitContent.kit.version}>
        <Hero
          files={heroTree(kitContent)}
          example={heroExample(kitContent)}
          skillSteps={kitContent.skillSteps}
          version={kitContent.kit.version}
          license={kitContent.kit.license}
          repoUrl={kitContent.kit.repoUrl}
        />
        <Problem templateHrefs={Object.fromEntries(kitContent.templates.map((t) => [t.slug, templateHref(t.fileName)]))} />
        <BeforeAfter demo={demo} data={BEFORE_AFTER} claimReal={canClaimReal(demo, BEFORE_AFTER)} />
        <Statement data={statementFrom(kitContent)} />
        <Layers layers={FIVE_LAYERS} guideUrl={kitContent.layers.url} />
        <Picker data={picker} />
        <Templates entries={gallery} />
        <HowItWorks jobs={how.jobs} principles={how.principles} />
        <Tools data={tools} />
        <Install data={install} />
        <Faq data={faq} />
        <Interacted />
      </main>
      <Closing data={closing} />
    </>
  );
}
