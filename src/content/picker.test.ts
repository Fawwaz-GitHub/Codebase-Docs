import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseSelection, SELECTION_PATH } from "./kit/parse-selection";
import type { KitContent } from "./kit/schema";
import { checklist, comboKey, DEFAULT_PHASE, DEFAULT_TYPE, linkFor, parseQuery, phaseSlug, pickerData, pickerRows, pickFiles, plain } from "./picker";
import { loadKitContent } from "./kit/load";

/*
 * Spec 007. A synthetic selection.md in the kit's explicit format (per-type cells and a Why column): the real
 * submodule's tables become explicit at the next kit release, and the three required cases on real data land
 * with that bump (`chore(kit): bump`). The synthetic rows are made up; they don't copy the kit's wording.
 */
const KIT = path.resolve(__dirname, "../../kit");
const real = readFileSync(path.join(KIT, SELECTION_PATH), "utf8");
const HEAD = "Client work | SaaS | Open source | Internal tool | Library / SDK |";

function section(start: string, next: string, table: string): (src: string) => string {
  return (src) => {
    const a = src.indexOf(start);
    const b = src.indexOf(next, a);
    if (a < 0 || b < 0) throw new Error(`fixture: can't find ${start}`);
    return `${src.slice(0, a)}${start}\n\n${table}\n\n${src.slice(b)}`;
  };
}

const PHASE0 = `| File | Why | When | ${HEAD}
|---|---|---|---|---|---|---|---|
| \`ALPHA.md\` | Alpha reason. | Always | ✅ | ✅ | ✅ | ✅ | ✅ critical |
| \`BETA.md\` | Beta reason. | Once there's a screen | when | when | when | when | — unless it draws |
| \`GAMMA.md\` | Gamma reason. | When names drift | ✅ | when | when | when | when |`;

const PHASE1 = `| File | Why | When | ${HEAD}
|---|---|---|---|---|---|---|---|
| \`docs/specs/NNN-name/\` | Spec reason. | Any feature | when | when | when | when | when |
| \`docs/DELTA.md\` | Delta reason. | Any API | when | when | when | when | — use \`docs/USE.md\` instead |`;

const PHASE2 = `| File | Why | ${HEAD}
|---|---|---|---|---|---|---|
| \`docs/HANDOFF.md\` | Handoff reason. | ✅ critical | — | — | When owners change | — |
| \`docs/PAY.md\` | Pay reason. | Rarely | ✅ if it charges | — | — | — |
| \`TEAM.md\` | Team reason. | — | — | ✅ | — | If public |
| \`OPS.md\` | Ops reason. | ✅ | ✅ | ✅ | Should | ✅ |`;

const PHASE3 = `| File | Why | When | ${HEAD}
|---|---|---|---|---|---|---|---|
| \`TEAM.md\` (team version) | Team reason, later. | More than one person | when | when | when | when | when |`;

const explicit = [
  (s: string) => s.replace("| Phase | Client work | SaaS | Open source | Internal tool | Library |", `| Phase | ${HEAD}`),
  (s: string) => s.replace("**3 — Grow / maintain**", "**3 — Grow & maintain**"),
  section("## Phase 0 — every project", "## Phase 1", PHASE0),
  section("## Phase 1 — building", "## Phase 2", PHASE1),
  section("## Phase 2 — before real users", "## Phase 3", PHASE2),
  section("## Phase 3 — grow / maintain", "## Situational", PHASE3),
].reduce((src, edit) => edit(src), real);

const selection = parseSelection(explicit);
const keys = (items: { key: string }[]) => items.map((i) => i.key);

describe("parsing the explicit selection.md (spec 007)", () => {
  it("reads labels, a Why per row and per-type cells", () => {
    expect(selection.projectTypes.find((t) => t.id === "library")?.label).toBe("Library / SDK");
    expect(selection.phases[3].name).toBe("Grow & maintain");
    const beta = selection.filesByPhase[0].rules[1];
    expect(plain(beta.why ?? [])).toBe("Beta reason.");
    expect(beta.byType?.saas).toEqual({ level: "conditional", note: "Once there's a screen" });
    expect(beta.byType?.library).toEqual({ level: "no", note: "unless it draws" });
    expect(selection.filesByPhase[2].rules[0].byType?.client).toEqual({ level: "yes", note: "critical" });
  });

  it("fails on a `when` cell in a table with no When column", () => {
    const broken = explicit.replace("| `docs/PAY.md` | Pay reason. | Rarely |", "| `docs/PAY.md` | Pay reason. | when |");
    expect(() => parseSelection(broken)).toThrowError(/When/);
  });

  it("fails on an empty cell", () => {
    const broken = explicit.replace("| `OPS.md` | Ops reason. | ✅ | ✅ |", "| `OPS.md` | Ops reason. |  | ✅ |");
    expect(() => parseSelection(broken)).toThrowError();
  });
});

describe("pickFiles", () => {
  it("is cumulative: earlier phases' files should already exist", () => {
    const pick = pickFiles(selection, "client", 2);
    expect(keys(pick.now)).toEqual(["docs/HANDOFF.md", "OPS.md", "ALPHA.md", "GAMMA.md"]);
    expect(pick.now.find((i) => i.key === "ALPHA.md")?.existing).toBe(true);
    expect(pick.now.find((i) => i.key === "docs/HANDOFF.md")).toMatchObject({ existing: false, note: "critical" });
  });

  it("lists triggers under Add when… and reasons under Skip for now", () => {
    const pick = pickFiles(selection, "library", 1);
    expect(pick.when.find((i) => i.key === "GAMMA.md")?.detail).toBe("When names drift");
    expect(pick.skip.map((i) => [i.key, i.detail])).toEqual([
      ["BETA.md", "unless it draws"],
      ["docs/DELTA.md", "use docs/USE.md instead"],
    ]);
  });

  it("a file skipped for a type is in neither Add now nor Add when…", () => {
    const pick = pickFiles(selection, "library", 0);
    expect(keys([...pick.now, ...pick.when])).not.toContain("BETA.md");
    expect(keys(pick.skip)).toContain("BETA.md");
  });

  it("doesn't list later phases", () => {
    const pick = pickFiles(selection, "saas", 0);
    expect(keys([...pick.now, ...pick.when, ...pick.skip])).toEqual(["ALPHA.md", "BETA.md", "GAMMA.md"]);
  });

  it("keeps a file named in two phases once, with the strongest answer", () => {
    const os = pickFiles(selection, "open-source", 3);
    expect(keys(os.now)).toContain("TEAM.md");
    expect(keys(os.when)).toContain("TEAM.md (team version)");
    // the two rows are different files (the kit labels the second "team version"); a skip never hides a when
    const client = pickFiles(selection, "client", 3);
    expect(keys(client.skip)).toContain("TEAM.md");
    expect(keys(client.when)).toContain("TEAM.md (team version)");
  });

  it("marks Should cells", () => {
    expect(pickFiles(selection, "internal", 2).now.find((i) => i.key === "OPS.md")?.note).toBe("should");
  });

  it("fails on rows without per-type cells (the v0.1.0 format)", () => {
    // v0.1.0's phase 0 rows had only File and When; the kit now ships per-type cells, so rebuild that shape here
    const old = section("## Phase 0 — every project", "## Phase 1", "| File | When | Notes |\n|---|---|---|\n| `ALPHA.md` | Always | Alpha note. |")(explicit);
    expect(() => pickFiles(parseSelection(old), "saas", 0)).toThrowError(/no per-type cells/);
  });

  it("fails on a phase the kit doesn't have", () => {
    expect(() => pickFiles(selection, "saas", 9)).toThrowError(/phase 9/);
  });
});

describe("checklist", () => {
  it("writes a Markdown task list without the skips", () => {
    const text = checklist(pickFiles(selection, "client", 1), "Client work", "First version");
    expect(text).toBe(
      [
        "## Docs for Client work · First version",
        "### Add now",
        "- [ ] `ALPHA.md`: Alpha reason (should already exist)",
        "- [ ] `GAMMA.md`: Gamma reason (should already exist)",
        "### Add when…",
        "- [ ] `BETA.md`: Beta reason (when: Once there's a screen)",
        "- [ ] `docs/specs/NNN-name/`: Spec reason (when: Any feature)",
        "- [ ] `docs/DELTA.md`: Delta reason (when: Any API)",
        "",
      ].join("\n"),
    );
  });
});

describe("parseQuery", () => {
  const slugs = selection.phases.map((p) => phaseSlug(p.name));

  it("makes readable phase ids", () => {
    expect(slugs).toEqual(["start", "first-version", "before-real-users", "grow-maintain"]);
  });

  it("reads known ids and falls back on anything else", () => {
    expect(parseQuery("?type=client&phase=before-real-users", slugs)).toEqual({ type: "client", phase: "before-real-users" });
    expect(parseQuery("?type=agency&phase=later", slugs)).toEqual({ type: DEFAULT_TYPE, phase: DEFAULT_PHASE });
    expect(parseQuery("", slugs)).toEqual({ type: "saas", phase: "start" });
  });
});

describe("linkFor", () => {
  const content = {
    templates: [
      { slug: "agents-md", fileName: "AGENTS.md" },
      { slug: "spec", fileName: "spec.md" },
      { slug: "adr", fileName: "adr.md" },
    ],
    fileGuide: {
      url: "https://github.com/o/kit/blob/abc/file-guide.md",
      entries: [
        { heading: "docs/BILLING.md (anything that charges money)", anchor: "docsbillingmd-anything-that-charges-money" },
        { heading: "GOVERNANCE.md / SUPPORT.md (open source)", anchor: "governancemd--supportmd-open-source" },
        { heading: "Agent commands / skills", anchor: "agent-commands--skills" },
      ],
    },
  } as unknown as KitContent; // only the fields linkFor reads
  const code = (value: string) => ({ kind: "code" as const, value });

  it("links a template in the gallery", () => {
    expect(linkFor(content, { files: ["AGENTS.md"], label: [code("AGENTS.md")] })).toEqual({ href: "#templates/AGENTS.md", external: false });
    expect(linkFor(content, { files: ["docs/specs/NNN-name/"], label: [] }).href).toBe("#templates/spec.md");
    expect(linkFor(content, { files: ["docs/decisions/NNNN-title.md"], label: [] }).href).toBe("#templates/adr.md");
  });

  it("otherwise links the file guide entry, or the guide itself", () => {
    expect(linkFor(content, { files: ["docs/BILLING.md"], label: [] }).href).toMatch(/#docsbillingmd-anything/);
    expect(linkFor(content, { files: ["SUPPORT.md"], label: [] }).href).toMatch(/#governancemd--supportmd/);
    expect(linkFor(content, { files: [".claude/commands/"], label: [{ kind: "text", value: "Agent commands / skills" }] }).href).toMatch(/#agent-commands--skills$/);
    expect(linkFor(content, { files: ["NOPE.md"], label: [] })).toEqual({ href: content.fileGuide.url, external: true });
  });
});

describe("pickerData", () => {
  it("renders every type × phase with links and a checklist", async () => {
    const { pickerData } = await import("./picker");
    const content = {
      kit: { repoUrl: "https://github.com/o/kit", commit: "a".repeat(40) },
      selection,
      templates: [{ slug: "spec", fileName: "spec.md" }],
      fileGuide: { url: "https://github.com/o/kit/blob/x/file-guide.md", entries: [{ heading: "ALPHA.md", anchor: "alphamd" }] },
    } as unknown as KitContent; // only the fields pickerData reads
    const data = pickerData(content);
    expect(data.answers).toHaveLength(20);
    expect(data.phases.map((p) => p.id)).toContain("start");
    const saasStart = data.answers.find((a) => a.type === "saas" && a.phase === "start");
    expect(saasStart?.now[0]).toMatchObject({ key: "ALPHA.md", href: "https://github.com/o/kit/blob/x/file-guide.md#alphamd", external: true });
    expect(saasStart?.checklist).toMatch(/^## Docs for SaaS · Start/);
    expect(data.situationalUrl).toBe(`https://github.com/o/kit/blob/${"a".repeat(40)}/skills/codebase-docs/references/selection.md#situational`);
  });
});

describe("pickerRows (one list per group, spec 007 option 1)", () => {
  const data = pickerData(loadKitContent(KIT));
  const rows = pickerRows(data);

  it("shows each pair exactly its answer, in its order", () => {
    for (const g of ["now", "when", "skip"] as const) {
      for (const a of data.answers) {
        const combo = comboKey(a.type, a.phase);
        const shown = rows[g].rows.filter((r) => r.on.includes(combo)).map((r) => [r.entry.key, r.entry.note, r.entry.existing, r.entry.detail]);
        expect(shown, `${g} ${combo}`).toEqual(a[g].map((e) => [e.key, e.note, e.existing, e.detail]));
        expect(rows[g].counts[combo]).toBe(a[g].length);
      }
    }
  });

  it("writes far fewer rows than the 20 answers did", () => {
    const before = data.answers.reduce((n, a) => n + a.now.length + a.when.length + a.skip.length, 0);
    const after = rows.now.rows.length + rows.when.rows.length + rows.skip.rows.length;
    expect(after).toBeLessThan(before / 3);
  });
});
