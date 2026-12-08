import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { parseMarkdown } from "@/content/kit/markdown";
import { Snippets } from "./Snippets";

const html = (md: string) => renderToStaticMarkup(<Snippets tree={parseMarkdown(md)} label="Without docs, as text" />);

describe("Snippets", () => {
  it("renders headings from h4, lists, code and inline marks", () => {
    const out = html("# Plan\n\n- **one** `a.md`\n\n```sh\npnpm test\n```\n");
    expect(out).toContain("<h4>Plan</h4>");
    expect(out).toContain("<li><p><strong>one</strong> <code>a.md</code></p></li>");
    expect(out).toContain("<pre><code>pnpm test</code></pre>");
  });

  it("never injects raw HTML", () => {
    const out = html('<script>alert(1)</script>\n\nhi <img src=x onerror="y">\n');
    expect(out).not.toContain("<script>");
    expect(out).not.toContain("<img");
    expect(out).toContain("&lt;script&gt;");
  });

  it("keeps a link's text only", () => {
    expect(html("[docs](https://evil.example)")).toBe('<div class="snippets" tabindex="0" role="region" aria-label="Without docs, as text"><p>docs</p></div>');
  });
});
