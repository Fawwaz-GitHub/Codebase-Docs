import { kitContent } from "@/content";

/*
 * The one page. It composes the sections in src/components/sections/ (one file each, none built yet)
 * and passes each one its data from kitContent: never read kit/ here.
 *
 * Planned order (spec 001 + the taste deal in DESIGN.md):
 *   Header (nav-mega) · Hero (collage) · Problem (word-highlight) · Kit · FilePicker · TemplateGallery
 *   · Jobs · Install · Close (close-type) · Footer (footer-columns)
 */
export default function Home() {
  return <main id="top" data-kit-version={kitContent.kit.version} />;
}
