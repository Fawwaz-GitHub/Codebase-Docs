import type { ReactNode } from "react";

/**
 * The taste `.card` (one card style for the whole page). With `href` the whole card is a link;
 * the taste motion layer lifts it 2px on hover.
 * A card holding UI drops its own box (`open`), so there are never more than two boxes deep.
 */
export function Card({
  title,
  href,
  open = false,
  headingLevel = 3,
  children,
}: {
  title?: ReactNode;
  href?: string;
  open?: boolean;
  headingLevel?: 3 | 4;
  children?: ReactNode;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  const className = open ? "card card--open" : "card";
  const body = (
    <>
      {title && <Heading>{title}</Heading>}
      {children}
    </>
  );
  return href ? (
    <a className={className} href={href}>
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}
