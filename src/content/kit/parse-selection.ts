import type { Paragraph, RootContent, TableCell } from "mdast";
import { KitContentError } from "./errors";
import {
  inlineCodes,
  inlineText,
  parseMarkdown,
  sectionsAt,
  tableData,
  tablesIn,
  toInline,
  toText,
  type Section,
} from "./markdown";
import {
  PROJECT_TYPE_IDS,
  type Applicability,
  type FileRule,
  type Inline,
  type Phase,
  type PhaseFiles,
  type ProjectType,
  type ProjectTypeId,
  type Selection,
} from "./schema";

export const SELECTION_PATH = "skills/codebase-docs/references/selection.md";

/** Column headings the kit uses for project types, in either table style. Anything else is drift. */
const TYPE_HEADERS: Record<string, ProjectTypeId> = {
  "client work": "client",
  client: "client",
  saas: "saas",
  "open source": "open-source",
  "internal tool": "internal",
  internal: "internal",
  library: "library",
  "library / sdk": "library",
};

const PHASE_HEADING = /^Phase (\d+)\s*[—–-]\s*(.+)$/;
const PHASE_ROW = /^(\d+)\s*[—–-]\s*(.+)$/;

/** Parse the kit's `selection.md` into picker data. Throws KitContentError on any structural surprise. */
export function parseSelection(source: string, file = SELECTION_PATH): Selection {
  const fail = (message: string): never => {
    throw new KitContentError(file, message);
  };
  const sections = sectionsAt(parseMarkdown(source), 2);
  const byHeading = (name: string) =>
    sections.find((s) => s.heading.toLowerCase() === name.toLowerCase()) ??
    fail(`missing "## ${name}" section`);

  const { projectTypes, phases } = parsePhases(byHeading("Phases"), fail);

  const phaseSections = sections.filter((s) => PHASE_HEADING.test(s.heading));
  const filesByPhase = phaseSections.map((s) => parsePhaseFiles(s, fail));
  const tableNumbers = phases.map((p) => p.number).join(",");
  const sectionNumbers = filesByPhase.map((p) => p.phase).join(",");
  if (tableNumbers !== sectionNumbers) {
    fail(`phases in the "Phases" table (${tableNumbers}) don't match the "## Phase N" sections (${sectionNumbers})`);
  }

  return {
    projectTypes,
    phases,
    filesByPhase,
    situational: parseSituational(byHeading("Situational"), fail),
    usuallySkip: firstParagraph(byHeading("Usually skip"), fail),
  };
}

type Fail = (message: string) => never;

function typeColumns(header: string[], from: number, fail: Fail, where: string): ProjectTypeId[] {
  const ids = header.slice(from).map(
    (label) => TYPE_HEADERS[label.toLowerCase()] ?? fail(`${where}: unknown project-type column "${label}"`),
  );
  const missing = PROJECT_TYPE_IDS.filter((id) => !ids.includes(id));
  if (missing.length || ids.length !== PROJECT_TYPE_IDS.length) {
    fail(`${where}: expected one column per project type (${PROJECT_TYPE_IDS.join(", ")}), got "${header.slice(from).join(", ")}"`);
  }
  return ids;
}

function parsePhases(section: Section, fail: Fail): { projectTypes: ProjectType[]; phases: Phase[] } {
  const [table] = tablesIn(section.nodes);
  if (!table) return fail(`"## Phases" has no table`);
  const { header, rows } = tableData(table);
  if (header[0] !== "Phase") fail(`"## Phases" table: first column should be "Phase", got "${header[0]}"`);
  const ids = typeColumns(header, 1, fail, `"## Phases" table`);
  const projectTypes = ids.map((id, i) => ({ id, label: header[i + 1] }));

  const phases = rows.map((cells, r): Phase => {
    const first = toText(cells[0]).trim();
    const match = PHASE_ROW.exec(first) ?? fail(`"## Phases" row ${r + 1}: expected "N — Name", got "${first}"`);
    const byType = Object.fromEntries(
      ids.map((id, i) => {
        const value = cells[i + 1] ? toText(cells[i + 1]).trim() : "";
        if (!value) fail(`"## Phases" row "${first}": empty cell for ${id}`);
        return [id, value];
      }),
    ) as Record<ProjectTypeId, string>;
    return { number: Number(match[1]), name: match[2].trim(), byType };
  });
  if (phases.length === 0) fail(`"## Phases" table has no rows`);
  return { projectTypes, phases };
}

function cellInline(cell: TableCell | undefined): Inline {
  return cell ? toInline(cell.children) : [];
}

function parsePhaseFiles(section: Section, fail: Fail): PhaseFiles {
  const where = `"## ${section.heading}"`;
  const phase = Number(PHASE_HEADING.exec(section.heading)![1]);
  const tables = tablesIn(section.nodes);
  if (tables.length !== 1) fail(`${where}: expected exactly one table, found ${tables.length}`);
  const { header, rows } = tableData(tables[0]);
  if (header[0] !== "File") fail(`${where}: first column should be "File", got "${header[0]}"`);

  // Two table styles: File | When | Notes (applies to every type), or
  // File | [Why] | [When] | one column per project type (cells: ✅, Should, `when`, other words, —).
  const lower = header.map((h) => h.toLowerCase());
  const firstType = lower.findIndex((h, i) => i > 0 && h in TYPE_HEADERS);
  const isTyped = firstType > 0;
  const named = (name: string) => {
    const i = lower.indexOf(name);
    return i > 0 && (!isTyped || i < firstType) ? i : -1;
  };
  const whyCol = named("why");
  const whenCol = named("when");
  const notesCol = named("notes");
  const ids = isTyped ? typeColumns(header, firstType, fail, where) : null;
  const known = new Set([0, whyCol, whenCol, notesCol].filter((i) => i >= 0));
  const extra = header.filter((_, i) => !known.has(i) && (!isTyped || i < firstType));
  if (extra.length) fail(`${where}: unexpected columns "${extra.join(", ")}"`);
  if (!isTyped && whenCol < 0) fail(`${where}: needs a "When" column or one column per project type`);

  const rules = rows.map((cells, r): FileRule => {
    const label = cellInline(cells[0]);
    const files = inlineCodes(label);
    const name = inlineText(label);
    if (files.length === 0) fail(`${where} row ${r + 1}: no file name in backticks in "${name}"`);
    const when = whenCol > 0 ? cellInline(cells[whenCol]) : null;
    if (when && when.length === 0) fail(`${where} row "${name}": empty "When"`);
    const why = whyCol > 0 ? cellInline(cells[whyCol]) : null;
    if (why && why.length === 0) fail(`${where} row "${name}": empty "Why"`);
    const notes = notesCol > 0 ? cellInline(cells[notesCol]) : null;
    if (!ids) return { files, label, when, notes, byType: null, why };
    const byType = Object.fromEntries(
      ids.map((id, i) => {
        const raw = inlineText(cellInline(cells[firstType + i])).trim();
        if (/^when$/i.test(raw)) {
          if (!when) fail(`${where} row "${name}": a "when" cell for ${id}, but the table has no "When" column`);
          return [id, { level: "conditional", note: inlineText(when!).trim() }];
        }
        if (raw === "") fail(`${where} row "${name}": empty cell for ${id}`);
        return [id, applicability(raw)];
      }),
    ) as Record<ProjectTypeId, Applicability>;
    return { files, label, when, notes, byType, why };
  });
  if (rules.length === 0) fail(`${where}: table has no rows`);
  return { phase, heading: section.heading, rules };
}

/** "✅ critical" → yes · "Should" → should · "—" → no · anything else ("If users") → conditional. */
export function applicability(raw: string): Applicability {
  const text = raw.trim();
  if (text === "" || /^[—–-](\s|$)/.test(text)) return { level: "no", note: text.replace(/^[—–-]\s*/, "").trim() };
  if (text.startsWith("✅")) {
    return { level: "yes", note: text.slice(1).trim().replace(/^\((.*)\)$/, "$1").trim() };
  }
  if (/^should\b/i.test(text)) return { level: "should", note: text.replace(/^should\b/i, "").trim() };
  return { level: "conditional", note: text };
}

function firstParagraph(section: Section, fail: Fail): Inline {
  const paragraph = section.nodes.find((n: RootContent): n is Paragraph => n.type === "paragraph");
  if (!paragraph) return fail(`"## ${section.heading}" has no paragraph`);
  return toInline(paragraph.children);
}

/** "`docs/I18N.md` (multiple languages/currencies) · `llms.txt` on a public docs site." → items. */
function parseSituational(section: Section, fail: Fail): Selection["situational"] {
  const items: Selection["situational"] = [];
  for (const run of firstParagraph(section, fail)) {
    if (run.kind === "code") {
      items.push({ file: run.value, note: "" });
    } else if (items.length) {
      items[items.length - 1].note += run.value;
    }
  }
  if (items.length === 0) fail(`"## Situational": no file names in backticks`);
  return items.map(({ file, note }) => ({
    file,
    note: note.replace(/·\s*$/, "").trim().replace(/\.$/, "").replace(/^\((.*)\)$/, "$1").trim(),
  }));
}
