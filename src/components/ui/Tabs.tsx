import type { ReactNode } from "react";

export interface TabItem {
  /** Unique on the page; used for element ids. */
  id: string;
  label: ReactNode;
  content: ReactNode;
}

/**
 * Taste `.tabs` markup. The taste skill's system.js wires the behaviour (click, arrow keys, the fade),
 * so this stays a Server Component. Never rotate tabs on a timer (DESIGN.md).
 * Without JS the first panel shows and the others stay hidden; put nothing essential only in later tabs.
 */
export function Tabs({ label, items, initial = 0 }: { label: string; items: TabItem[]; initial?: number }) {
  return (
    <div className="stack-4">
      <div className="tabs" role="tablist" aria-label={label}>
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className="tab"
            role="tab"
            id={`tab-${item.id}`}
            aria-controls={`panel-${item.id}`}
            aria-selected={i === initial}
            tabIndex={i === initial ? 0 : -1}
            // system.js changes these after load
            suppressHydrationWarning
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`panel-${item.id}`}
          aria-labelledby={`tab-${item.id}`}
          hidden={i !== initial}
          suppressHydrationWarning
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
