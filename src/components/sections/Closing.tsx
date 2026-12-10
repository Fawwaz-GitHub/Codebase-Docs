import { trackAttrs } from "@/content/analytics";
import type { ClosingData } from "@/content/site";
import { Button } from "@/components/ui/Button";

/**
 * The close and the footer (spec 013): the taste `footer.closing` (public/assets/system.css), one last screen whose
 * .wrap holds exactly two rows: the dealt `close-type` (the h2, one line, the big button across the .wrap) and the
 * dealt `footer-columns` links (the company block, "The kit", then the legal row with the credits line last).
 * Server-only markup: nothing here needs JS.
 */
export function Closing({ data }: { data: ClosingData }) {
  return (
    <footer className="footer closing" id="get-started" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--type">
          <div className="section-head">
            <h2 id="close-h">{data.heading}</h2>
            <p>{data.line}</p>
          </div>
          <Button href={data.action.href} size="xl" className="btn--wide" {...trackAttrs("install", { from: "close" })}>
            {data.action.label}
          </Button>
          <p className="closing__star">
            <a className="link" href={data.star.href} {...trackAttrs("github", { from: "close" })}>
              {data.star.label}
            </a>
          </p>
        </div>

        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4 closing__brand">
              <a className="nav__logo" href="#top">
                <span className="mark mark--initial" aria-hidden="true">
                  c
                </span>
                codebase-docs
              </a>
              <p className="footer__lede">{data.lede}</p>
            </div>
            <nav className="span-2 footer__col closing__kit" aria-labelledby="footer-kit-h">
              <h3 id="footer-kit-h">The kit</h3>
              <ul>
                {data.kitLinks.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} {...(link.label === "GitHub" ? trackAttrs("github", { from: "footer" }) : {})}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="footer__legal">
            {data.version.href ? (
              <a className="m-link m-link--bare" href={data.version.href} data-kit-version>
                {data.version.label}
              </a>
            ) : (
              <span data-kit-version>{data.version.label}</span>
            )}
            <span>
              This site&rsquo;s docs were set up with the codebase-docs skill:{" "}
              <a className="m-link m-link--bare" href={data.projectMd.href}>
                read its <code className="file">PROJECT.md</code>
              </a>
            </span>
            <a className="m-link m-link--bare closing__maker" href={data.maker.href}>{data.maker.label}</a>
            <a className="credits m-link m-link--bare" href={data.credits.href}>
              {data.credits.label}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
