import type { Metadata, Viewport } from "next";
import "./globals.css";

/*
 * The page shell follows the taste skill's starter (public/assets/starter.html) and the deal in DESIGN.md:
 * software page · radius sharp · ground sky · buttons arrow · SUSE + JetBrains Mono · brand colours.
 * The :root block is exactly what `start.mjs brand` printed (DESIGN.md, Colour). Don't edit it by hand.
 */
const BRAND_ROOT = `
:root {
  --p-bg: #071317; --p-surface: #101c20; --p-ink: #e8f1f2; --p-muted: #808b8e;
  --p-accent: #02a0a0; --p-accent-ink: #071317; --p-action: #02a0a0; --p-action-ink: #071317;
  --p-inv-bg: #e8f1f2; --p-inv-surface: #d6dfe1; --p-inv-ink: #071317; --p-inv-muted: #525e61;
  --p-inv-accent: #071317; --p-inv-accent-ink: #e8f1f2; --p-inv-action: #071317; --p-inv-action-ink: #e8f1f2;
  --font-display: "SUSE", system-ui, sans-serif;
  --font-text: "SUSE", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 500;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.04em;
}`;

/** The dealt moments (DESIGN.md): preloaded here, mounted by system.js. */
const MOMENTS = ["iris-opens", "word-highlight"];

// TODO(spec 001): final title/description come with the copy pass (taste copy rules).
export const metadata: Metadata = {
  title: "codebase-docs-kit: the Markdown docs AI coding agents need",
  description:
    "A Claude skill, templates and a guide that set up PROJECT.md, AGENTS.md, DESIGN.md and the rest of your repo's docs.",
  openGraph: { type: "website" },
  twitter: { card: "summary_large_image" },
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
        <style dangerouslySetInnerHTML={{ __html: BRAND_ROOT }} />
        <link rel="stylesheet" href="/assets/ui/base.css" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)",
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
        <script type="module" src="/assets/system.js" />
        <script type="module" src="/assets/motion/motion.js" />
        <script type="module" src="/assets/layout/layout.js" />
      </body>
    </html>
  );
}
