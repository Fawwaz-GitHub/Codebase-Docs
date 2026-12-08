import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Tabs } from "./Tabs";

describe("Tabs", () => {
  const items = [
    { id: "a", label: "Without <docs>", content: <p>A</p> },
    { id: "b", label: "With docs", content: <p>B</p> },
  ];

  it("writes the taste tab row with escaped labels", () => {
    const out = renderToStaticMarkup(<Tabs label="Output" items={items} />);
    expect(out).toContain('<button type="button" class="tab" role="tab" id="tab-a" aria-controls="panel-a" aria-selected="true" tabindex="0">Without &lt;docs&gt;</button>');
    expect(out).toContain('id="panel-b" aria-labelledby="tab-b" hidden=""');
  });

  it("never hides a panel in the HTML with stackWithoutJs", () => {
    const out = renderToStaticMarkup(<Tabs label="Output" items={items} stackWithoutJs />);
    expect(out).not.toContain("hidden");
    expect(out).toContain('class="stack-4 tabs-stack"');
  });
});
