import type { MetadataRoute } from "next";
import { siteTarget } from "@/content/site-url";

export const dynamic = "force-static";

/** Spec 014: everything allowed on the real site; a preview deploy disallows everything (and its page is noindex). */
export default function robots(): MetadataRoute.Robots {
  const { origin, indexable } = siteTarget();
  return indexable
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: `${origin}/sitemap.xml` }
    : { rules: { userAgent: "*", disallow: "/" } };
}
