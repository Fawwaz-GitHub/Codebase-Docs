import { formatCount, KIT_REPO } from "@/content/github";
import { trackAttrs } from "@/content/analytics";
import type { TemplateGroup } from "@/content/templates-nav";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HeaderBehaviour } from "./HeaderBehaviour";

/** Section ids are contracts with the page's sections (spec 001, spec 002). */
export const NAV_LINKS = [
  { id: "why", label: "Why" },
  { id: "picker", label: "Picker" },
  { id: "templates", label: "Templates" },
  { id: "install", label: "Install" },
  { id: "faq", label: "FAQ" },
] as const;

const chevron = (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * The site header (spec 002): the taste `nav-mega` bar (public/assets/system.css, .nav).
 * system.js runs the phone sheet, Escape, link-close and aria-expanded; HeaderBehaviour adds the
 * scrolled border, the current section and the focus trap.
 */
export function Header({ stars, templateGroups }: { stars: number | null; templateGroups: TemplateGroup[] }) {
  const starLabel = stars === null ? "" : `, ${stars.toLocaleString("en")} ${stars === 1 ? "star" : "stars"}`;
  return (
    <header className="nav" id="site-header">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          Skip to content
        </a>
        <a className="nav__logo" href="#top">
          <span className="mark mark--initial" aria-hidden="true">
            c
          </span>
          codebase-docs
        </a>

        <nav className="nav__links" id="site-nav" aria-label="Main">
          {NAV_LINKS.map((link) =>
            link.id === "templates" ? (
              <div className="nav__item" key={link.id}>
                <a className="nav__link" href={`#${link.id}`} data-nav-section={link.id}>
                  {link.label} {chevron}
                </a>
                {/* rendered here (not by system.js) so React and system.js agree on the markup */}
                <button className="nav__expand" type="button" aria-expanded="false" aria-label="Show Templates links">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div className="nav__menu">
                  <div className="wrap grid">
                    {templateGroups.map((group) => (
                      <div className="menu-col span-3" key={group.label}>
                        <p className="t-label">{group.label}</p>
                        {group.links.map((t) => (
                          <a href={t.href} key={t.slug}>
                            <span className="mono menu-col__file">{t.fileName}</span>
                            <span>{t.meta}</span>
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="nav__item" key={link.id}>
                <a className="nav__link" href={`#${link.id}`} data-nav-section={link.id}>
                  {link.label}
                </a>
              </div>
            ),
          )}
        </nav>

        <div className="nav__actions">
          <ThemeToggle />
          <a
            className="nav__link nav__github"
            href={`https://github.com/${KIT_REPO}`}
            aria-label={`GitHub${starLabel}`}
            {...trackAttrs("github", { from: "header" })}
          >
            {/* the real GitHub mark from the taste icon set; ic-ink turns it white on a dark ground */}
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, a local SVG */}
            <img className="ic-svg ic-ink nav__github-mark" src="/assets/icons/github.svg" alt="" width={18} height={18} />
            <span aria-hidden="true">GitHub</span>
            {stars !== null && (
              <span className="nav__stars" aria-hidden="true">
                ★ {formatCount(stars)}
              </span>
            )}
          </a>
          <Button href="#install" arrow={false} {...trackAttrs("install", { from: "header" })}>
            Install
          </Button>
        </div>

        <button
          className="nav__toggle"
          type="button"
          aria-expanded="false"
          aria-controls="site-nav"
          aria-label="Menu"
          suppressHydrationWarning
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <HeaderBehaviour sectionIds={NAV_LINKS.map((l) => l.id)} />
    </header>
  );
}
