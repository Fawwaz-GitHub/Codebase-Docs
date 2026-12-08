import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Problem, PROBLEM_CARDS } from "@/components/sections/Problem";
import { kitContent } from "@/content";
import { getStarCount } from "@/content/github";
import { heroTree } from "@/content/hero";
import { assertKitPaths } from "@/content/kit-paths";
import { templateNavGroups } from "@/content/templates-nav";

/*
 * The one page. It composes the sections in src/components/sections/ (one file each)
 * and passes each one its data from kitContent: never read kit/ here.
 *
 * Order (spec 001 + the taste deal in DESIGN.md):
 *   Header (built, spec 002) · Hero (built, spec 003, collage) · Why (built, spec 004) · Kit · Picker · Templates
 *   · Jobs · Install · FAQ · Close (close-type) · Footer (footer-columns)
 */
export default async function Home() {
  // build time only (static export); null on any failure, never breaks the build (spec 002)
  const stars = await getStarCount();
  // file names the site's own copy names must still be in the kit, or the build fails (spec 004)
  assertKitPaths(kitContent, PROBLEM_CARDS, "the problem section (#why)");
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
        <Problem />
      </main>
    </>
  );
}
