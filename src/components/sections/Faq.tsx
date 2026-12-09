import { Fragment } from "react";
import type { FaqData } from "@/content/faq";
import { ICONS } from "@/components/ui/icons";
import { FaqOpen } from "./FaqOpen";

/*
 * Spec 012, #faq: the taste `faq` recipe (the page's split: heading, a grey line and a link on the left; `.faq` on the
 * right, a 1px rule closing each row), its rows native <details>. From 1024 every answer shows open, as taste's FAQ
 * does; below 1024 it's an accordion, all closed (F1). The list is `.faq-list`, not taste's `.faq`: system.js opens
 * every `.faq` <details> for good and blocks its summary, so an accordion can't live there. globals.css gives
 * `.faq-list` the same look as system.css's `.faq`. Works without JS; FaqOpen keeps `open` true to what's shown and opens a row a #faq-<id> link names. The FAQPage JSON-LD is built
 * from the same entries (src/content/faq.ts).
 */
export function Faq({ data }: { data: FaqData }) {
  return (
    <section className="section faq-section" id="faq" aria-labelledby="faq-h">
      <div className="wrap grid">
        <div className="span-5 section-head faq__head">
          <h2 id="faq-h">FAQ about the kit</h2>
          <p className="muted faq__line">Not answered here? Ask on GitHub.</p>
          <a className="link" href={data.issuesUrl}>
            Open an issue
          </a>
        </div>
        <div className="faq-list span-7">
          {data.entries.map((e) => (
            <details key={e.id} id={`faq-${e.id}`} className="faq__row">
              <summary className="faq__sum">
                <h3 className="faq__q">{e.question}</h3>
                <svg
                  className="ic ic-svg ic-20 faq__chev"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                  dangerouslySetInnerHTML={{ __html: ICONS["chevron-down"] }}
                />
              </summary>
              <p className="faq__a">
                {e.parts.map((p, i) =>
                  p.file ? (
                    <code key={i} className="file">
                      {p.text}
                    </code>
                  ) : (
                    <Fragment key={i}>{p.text}</Fragment>
                  ),
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data.jsonLd).replace(/</g, "\\u003c") }} />
      <FaqOpen />
    </section>
  );
}
