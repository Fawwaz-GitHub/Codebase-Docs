import type { MetadataRoute } from "next";
import { siteTarget } from "@/content/site-url";

export const dynamic = "force-static";

/** Spec 014: the one page. /llms.txt isn't a page, so it isn't listed (L6). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteTarget().origin}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
