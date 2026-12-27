/*
 * Spec 014, L3: the site's canonical origin. SITE_URL is server-side only (read at build, never sent to the browser).
 * - production on Vercel (VERCEL_ENV=production): SITE_URL is required, or the build fails, so a wrong canonical can't ship;
 * - a Vercel preview: https://$VERCEL_URL, and the page is noindex (robots.txt disallows everything);
 * - anywhere else (local builds, tests): SITE_URL if set, else http://localhost:3000.
 */

export type SiteTarget = { origin: string; indexable: boolean; production: boolean };

export class SiteUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SiteUrlError";
  }
}

/** "https://example.com/" → "https://example.com"; a path, query or non-http(s) URL is refused. */
export function normaliseOrigin(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new SiteUrlError(`SITE_URL isn't a URL: ${JSON.stringify(raw)}`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new SiteUrlError(`SITE_URL must be http(s): ${raw}`);
  if ((url.pathname !== "/" && url.pathname !== "") || url.search || url.hash) {
    throw new SiteUrlError(`SITE_URL must be an origin with no path, query or hash (got ${raw})`);
  }
  return url.origin;
}

export function siteTarget(env: Partial<Record<string, string>> = process.env): SiteTarget {
  const site = env.SITE_URL?.trim();
  if (env.VERCEL_ENV === "production") {
    if (!site) throw new SiteUrlError("SITE_URL is required for a production build (the canonical URL, sitemap and share image use it). Set it in the Vercel project's environment variables.");
    return { origin: normaliseOrigin(site), indexable: true, production: true };
  }
  if (env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "development") {
    const origin = env.VERCEL_URL ? normaliseOrigin(`https://${env.VERCEL_URL}`) : site ? normaliseOrigin(site) : "http://localhost:3000";
    return { origin, indexable: false, production: false };
  }
  return { origin: site ? normaliseOrigin(site) : "http://localhost:3000", indexable: true, production: false };
}
