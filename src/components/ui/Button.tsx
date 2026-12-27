import type { ComponentProps, ReactNode } from "react";

/** The taste skill's drawn arrow: its stem grows on hover (assets/motion). The primary button carries it. */
function Arrow() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

type Common = {
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "xl";
  /** The primary's drawn arrow; the header's distilled button goes without it (globals.css also drops the CSS glyph). */
  arrow?: boolean;
  children: ReactNode;
  className?: string;
};

type AsLink = Common & { href: string } & Omit<ComponentProps<"a">, keyof Common | "href">;
type AsButton = Common & { href?: undefined } & Omit<ComponentProps<"button">, keyof Common>;

/**
 * Taste `.btn`: one button pair across the page (DESIGN.md). Labels are a verb and an object ("Install the skill").
 * Renders an <a> when given href, otherwise a <button type="button">.
 */
export function Button(props: AsLink | AsButton) {
  const { variant = "primary", size = "md", arrow = true, children, className, ...rest } = props;
  const classes = [
    "btn",
    `btn--${variant}`,
    size === "sm" && "btn--sm",
    size === "xl" && "btn--xl",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const content = (
    <>
      {children}
      {variant === "primary" && arrow && <Arrow />}
    </>
  );
  if (rest.href !== undefined) {
    return (
      <a className={classes} {...(rest as Omit<AsLink, keyof Common>)}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...(rest as Omit<AsButton, keyof Common>)}>
      {content}
    </button>
  );
}

/** Taste `.btn-row`: stacks full width on a phone. */
export function ButtonRow({ children }: { children: ReactNode }) {
  return <div className="btn-row">{children}</div>;
}
