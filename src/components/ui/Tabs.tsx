import type { ReactNode } from "react";

export interface TabItem {
  /** Unique on the page; used for element ids. */
  id: string;
  /** Plain text: the tab row is written as HTML (see below). */
  label: string;
  content: ReactNode;
}

interface TabsProps {
  label: string;
  items: TabItem[];
  initial?: number;
  /**
   * Without JS, show every panel stacked and no tab row (spec 005). The panels are never `hidden` in
   * the HTML; the tab row shows only once the head script has run (`html[data-theme]`), and CSS hides
   * the unselected panels from the first paint (`.tabs-stack` in globals.css), so nothing flashes.
   */
  stackWithoutJs?: boolean;
  className?: string;
}

/**
 * Taste `.tabs` markup. The taste skill's system.js wires the behaviour (click, arrow keys, the fade),
 * so this stays a Server Component. Never rotate tabs on a timer (DESIGN.md).
 * By default, without JS the first panel shows and the others stay hidden; put nothing essential only
 * in later tabs (or use `stackWithoutJs`).
 */
export function Tabs({ label, items, initial = 0, stackWithoutJs = false, className }: TabsProps) {
  const classes = ["stack-4", stackWithoutJs && "tabs-stack", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      {/* The tab row is server HTML that React doesn't reconcile: the taste motion.js prepends its sliding
          indicator (.m-tab-ind) here before hydration, and system.js sets aria-selected/tabindex. As React
          children those would be a hydration mismatch (React #418) that re-renders the whole page. */}
      <div className="tabs" role="tablist" aria-label={label} dangerouslySetInnerHTML={{ __html: tabRow(items, initial) }} />
      <div className="tabs__panels">
        {items.map((item, i) => (
          <div
            key={item.id}
            role="tabpanel"
            id={`panel-${item.id}`}
            aria-labelledby={`tab-${item.id}`}
            hidden={stackWithoutJs ? undefined : i !== initial}
            suppressHydrationWarning
          >
            {item.content}
          </div>
        ))}
      </div>
    </div>
  );
}

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The taste tab buttons as HTML; ids and labels escaped. */
function tabRow(items: TabItem[], initial: number): string {
  return items
    .map((item, i) => {
      const id = escape(item.id);
      const on = i === initial;
      return `<button type="button" class="tab" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${on}" tabindex="${on ? 0 : -1}">${escape(item.label)}</button>`;
    })
    .join("");
}
