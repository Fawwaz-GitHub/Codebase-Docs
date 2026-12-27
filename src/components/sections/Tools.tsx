import type { ToolsData } from "@/content/tools";

/*
 * Spec 011, #tools: one AGENTS.md, every tool's own file pointing to it. The diagram is the taste hub
 * (public/assets/diagrams/diagram.js, mounted by mount.js from layout.tsx), drawn in text only: no logos or icons
 * (the request). Its spec is built from src/content/tools.ts. Until the script draws it, and if it never runs, the same
 * facts show as a list inside the box; diagram.js replaces it. The pulse is the taste one: one 3.2s ripple out from
 * AGENTS.md, restarting on hover or focus, with the system's pause disc; it holds still on a phone and under reduced
 * motion.
 */
export function Tools({ data }: { data: ToolsData }) {
  const spec = {
    layout: "hub",
    alt: data.alt,
    center: { label: data.centre },
    // "card" at every width the hub shows (640 up): the file name over "Tool · points to AGENTS.md"
    spokes: data.spokes.map((s) => ({ label: s.path, sub: `${s.tool} · ${data.pointsTo}`, kind: "card" })),
    motion: { cycle: 3.2 },
  };
  const flow = {
    layout: "tree",
    alt: data.alt,
    // each row stays a small card (the spokes' "kind"), so it keeps its "Tool · points to AGENTS.md" line
    root: { ...spec.center, children: spec.spokes },
    // shown only under 640, where diagram.js holds every diagram still: say so in the spec too
    motion: { pulse: "none" },
  };
  return (
    <section className="section tools" id="tools" aria-labelledby="tools-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="tools-h">One source of truth, every tool.</h2>
        </div>
        {/* static HTML: diagram.js redraws this box before React hydrates, so React must not own its children */}
        <div className="panel tools__panel tools__panel--hub" dangerouslySetInnerHTML={{ __html: diagramHtml(data, spec) }} />
        {/* a phone: four long file names can't sit round a hub in 340px, so the same facts are drawn as the taste tree's outline: AGENTS.md, then one row per file */}
        <div className="panel tools__panel tools__panel--flow" dangerouslySetInnerHTML={{ __html: diagramHtml(data, flow) }} />
        <p className="tools__line">The skill runs in Claude. The templates and guide work with any tool that reads Markdown.</p>
        <a className="link tools__link" href={data.agentsMdUrl}>
          Which tools read AGENTS.md?
        </a>
      </div>
    </section>
  );
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* the .dg box: the spec as JSON in a script (safe for any label, diagrams.md) and the same facts as a list for no JS */
function diagramHtml(data: ToolsData, spec: object): string {
  const items = data.spokes
    .map((s) => `<li><code class="file">${esc(s.path)}</code><span class="tools__sub">${esc(`${s.tool} · ${data.pointsTo}`)}</span></li>`)
    .join("");
  return (
    `<div class="dg tools__dg" data-diagram="" role="img" aria-label="${esc(data.alt)}">` +
    `<script type="application/json">${JSON.stringify(spec).replace(/</g, "\\u003c")}</script>` +
    `<div class="tools__fallback"><p class="tools__centre"><code class="file">${esc(data.centre)}</code></p>` +
    `<ul class="tools__list" role="list">${items}</ul></div></div>`
  );
}
