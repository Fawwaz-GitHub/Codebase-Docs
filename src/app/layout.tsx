import type { Metadata, Viewport } from "next";
import "./globals.css";
import { kitContent } from "@/content";
import { siteTarget } from "@/content/site-url";
import { alt as SHARE_ALT, size as SHARE_SIZE } from "@/og/share-image";
import { Analytics } from "@/components/Analytics";

/*
 * The page shell follows the taste skill's starter (public/assets/starter.html) and the deal in DESIGN.md:
 * software page · radius sharp · ground sky · buttons arrow · SUSE + JetBrains Mono · brand colours.
 * Both palettes are exactly what `start.mjs brand` printed (DESIGN.md, Colour). Don't edit them by hand.
 */
const PALETTE_DARK = `
  --p-bg: #071317; --p-surface: #101c20; --p-ink: #e8f1f2; --p-muted: #808b8e;
  --p-accent: #02a0a0; --p-accent-ink: #071317; --p-action: #02a0a0; --p-action-ink: #071317;
  --p-inv-bg: #e8f1f2; --p-inv-surface: #d6dfe1; --p-inv-ink: #071317; --p-inv-muted: #525e61;
  --p-inv-accent: #071317; --p-inv-accent-ink: #e8f1f2; --p-inv-action: #071317; --p-inv-action-ink: #e8f1f2;
  color-scheme: dark;`;

const PALETTE_LIGHT = `
  --p-bg: #f3f8f8; --p-surface: #e5ebeb; --p-ink: #071317; --p-muted: #5e686a;
  --p-accent: #027d7d; --p-accent-ink: #f3f8f8; --p-action: #027d7d; --p-action-ink: #f3f8f8;
  --p-inv-bg: #071317; --p-inv-surface: #142024; --p-inv-ink: #f3f8f8; --p-inv-muted: #8f989a;
  --p-inv-accent: #027d7d; --p-inv-accent-ink: #f3f8f8; --p-inv-action: #027d7d; --p-inv-action-ink: #f3f8f8;
  color-scheme: light;`;

const TYPE = `
  --font-display: "SUSE", system-ui, sans-serif;
  --font-text: "SUSE", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 500;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.04em;`;

/* Dark is the default. The pre-paint script sets data-theme; without JS the system preference decides. */
const BRAND_ROOT = `
:root {${PALETTE_DARK}${TYPE}
}
html[data-theme="light"] {${PALETTE_LIGHT}
}
@media (prefers-color-scheme: light) {
  html:not([data-theme]) {${PALETTE_LIGHT}
  }
}`;

/**
 * Runs before first paint (spec 002): reads the saved choice (light | dark | system, default system),
 * sets <html data-theme> and data-theme-pref, so there is no flash of the wrong theme.
 * ThemeToggle keeps them in step afterwards.
 */
const THEME_SCRIPT = `(function(){var d=document.documentElement,p;try{p=localStorage.getItem('theme')}catch(e){}if(p!=='light'&&p!=='dark')p='system';var t=p==='system'?(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p;d.setAttribute('data-theme-pref',p);d.setAttribute('data-theme',t)})()`;

/** The dealt moments (DESIGN.md): preloaded here, mounted by system.js. */
const MOMENTS = ["iris-opens", "word-highlight"];

/*
 * Spec 014: the title is ours (L2: the product name first), the description is the kit's own sentence from plugin.json,
 * and every URL is absolute from SITE_URL (L3; a Vercel production build fails without it). The share image is
 * /og.png (src/app/og.png/route.tsx, drawn by src/og/share-image.tsx); the icon is icon.svg.
 */
const SITE = siteTarget();
/** spec 014, L9 option 4: the phone width where the hero rests and the effect is its still (taste's phone line, 639px) */
const PHONE = "(max-width: 639px)";
const PHONE_STILL_SCRIPT = `import{config}from"/assets/effects/fx.js";if(matchMedia("${PHONE}").matches)config.forceFallback=true;`;
const TITLE = "codebase-docs-kit: Markdown docs for AI coding agents";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.origin),
  title: TITLE,
  description: kitContent.kit.description,
  alternates: { canonical: "/" },
  robots: SITE.indexable ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "codebase-docs-kit",
    title: TITLE,
    description: kitContent.kit.description,
    locale: "en",
    images: [{ url: "/og.png", ...SHARE_SIZE, alt: SHARE_ALT, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: kitContent.kit.description,
    images: [{ url: "/og.png", alt: SHARE_ALT }],
  },
  other: { "site-kind": "software", "page-type": "software" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#071317",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="sharp"
      data-ground="sky"
      data-buttons="arrow"
      data-motion=""
      // the taste scripts set classes on <html> before React hydrates
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=SUSE:wght@400..700&family=JetBrains+Mono:wght@400..500&display=swap"
        />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/icons/icon.css" />
        <link rel="stylesheet" href="/assets/diagrams/diagram.css" />
        <style dangerouslySetInnerHTML={{ __html: BRAND_ROOT }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="stylesheet" href="/assets/ui/base.css" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              // spec 014, L9 option 4 (maintainer, 2026-12-10): under 640px the hero shows at rest; the
              // taste entrance (motion.js) runs only when this line set m-enter
              `if(!matchMedia('${PHONE}').matches){document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)}`,
          }}
        />
        <script src="/assets/backgrounds/backgrounds.js" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)",
          }}
        />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        {MOMENTS.map((id) => (
          <link key={id} rel="modulepreload" href={`/assets/moments/${id}/moment.js`} />
        ))}
      </head>
      <body suppressHydrationWarning>
        {children}
        {/* spec 014, L9 option 4: under 640px every effect shows its CSS still (fx.js config, read by system.js) */}
        <script type="module" dangerouslySetInnerHTML={{ __html: PHONE_STILL_SCRIPT }} />
        <script type="module" src="/assets/system.js" />
        <script type="module" src="/assets/motion/motion.js" />
        <script type="module" src="/assets/layout/layout.js" />
        <script type="module" src="/assets/diagrams/mount.js" />
        {/* spec 014, ADR-0003: Vercel Web Analytics page views, production only; no cookies */}
        <Analytics enabled={SITE.production} />
      </body>
    </html>
  );
}
