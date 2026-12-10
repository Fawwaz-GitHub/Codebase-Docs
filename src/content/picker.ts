import { templateHref } from "./template-href";
import { KitContentError } from "./kit/errors";
import type { FileRule, Inline, KitContent, ProjectTypeId, Selection } from "./kit/schema";
import { PROJECT_TYPE_IDS } from "./kit/schema";

/*
 * The file picker's rules (spec 007). The kit's selection.md says, per phase and project type, whether a file
 * is added (✅ / Should), added once something is true (a trigger), or skipped (—). This file only reads that:
 * every answer comes from the kit's cells, never from text written here.
 */

const SELECTION = "skills/codebase-docs/references/selection.md";

export const DEFAULT_TYPE: ProjectTypeId = "saas";
export const DEFAULT_PHASE = "start";

export interface PickItem {
  /** The row's File cell as plain text; unique within one answer. */
  key: string;
  label: Inline;
  /** File paths the row names (for the link). */
  files: string[];
  why: Inline | null;
  /** The cell's wording after ✅, e.g. "critical"; "should" for a Should cell. */
  note: string;
  /** Add now only: the file comes from an earlier phase, so it should already exist. */
  existing: boolean;
  /** Add when… only: the kit's trigger. Skip for now: the kit's reason (may be empty). */
  detail: string;
  /** The row's phase number. */
  phase: number;
}

export interface PickResult {
  now: PickItem[];
  when: PickItem[];
  skip: PickItem[];
}

export const plain = (inline: Inline): string => inline.map((part) => part.value).join("");

/** Markdown for an inline run (code stays code). */
export const markdown = (inline: Inline): string =>
  inline
    .map((part) =>
      part.kind === "code" ? `\`${part.value}\`` : part.kind === "strong" ? `**${part.value}**` : part.kind === "emphasis" ? `*${part.value}*` : part.value,
    )
    .join("");

/** "Before real users" → "before-real-users"; "Grow & maintain" → "grow-maintain". */
export const phaseSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type Group = keyof PickResult;

const RANK = { skip: 0, when: 1, now: 2 } as const;

/**
 * The answer for one project type at one phase. Cumulative: every phase up to the picked one counts; later phases
 * are not listed (spec 007, K5). A file named in two phases (CONTRIBUTING.md has a team version) appears once, with
 * the strongest answer: Add now beats Add when…, which beats Skip for now. Throws if a row has no per-type cells.
 */
export function pickFiles(selection: Selection, type: ProjectTypeId, phaseNumber: number): PickResult {
  if (!selection.phases.some((p) => p.number === phaseNumber)) {
    throw new KitContentError(SELECTION, `the picker asked for phase ${phaseNumber}, which the kit doesn't have`);
  }
  const chosen = new Map<string, { group: Group; item: PickItem }>();
  for (const block of selection.filesByPhase) {
    if (block.phase > phaseNumber) continue;
    for (const rule of block.rules) {
      const entry = classify(rule, type, block.phase, phaseNumber, block.heading);
      const before = chosen.get(entry.item.key);
      if (!before || RANK[entry.group] > RANK[before.group]) chosen.set(entry.item.key, entry);
    }
  }
  const pick: PickResult = { now: [], when: [], skip: [] };
  for (const { group, item } of chosen.values()) pick[group].push(item);
  // files to write today first, then the ones that should already exist
  pick.now.sort((a, b) => Number(a.existing) - Number(b.existing));
  return pick;
}

function classify(rule: FileRule, type: ProjectTypeId, phase: number, picked: number, heading: string): { group: Group; item: PickItem } {
  const key = plain(rule.label).trim();
  if (!rule.byType) {
    throw new KitContentError(SELECTION, `"${heading}": the row for ${key} has no per-type cells, so the picker can't answer for each project type`);
  }
  const cell = rule.byType[type];
  const base = { key, label: rule.label, files: rule.files, why: rule.why, phase, note: "", existing: false, detail: "" };
  switch (cell.level) {
    case "yes":
    case "should":
      return {
        group: "now",
        item: { ...base, note: cell.level === "should" ? "should" : cell.note, existing: phase < picked },
      };
    case "conditional":
      if (!cell.note) throw new KitContentError(SELECTION, `"${heading}": ${key} is conditional for ${type} but names no trigger`);
      return { group: "when", item: { ...base, detail: cell.note } };
    case "no":
      return { group: "skip", item: { ...base, detail: cell.note } };
  }
}

/** The picker's Markdown task list (spec 007): Skip for now is left out; should-exist items stay unchecked to verify. */
export function checklist(pick: PickResult, typeLabel: string, phaseName: string): string {
  const line = (item: PickItem, extra: string) => {
    const why = item.why ? `: ${markdown(item.why).replace(/\.$/, "")}` : "";
    return `- [ ] ${markdown(item.label)}${why}${extra}`;
  };
  const out = [`## Docs for ${typeLabel} · ${phaseName}`];
  if (pick.now.length) {
    out.push("### Add now", ...pick.now.map((item) => line(item, item.existing ? " (should already exist)" : "")));
  }
  if (pick.when.length) out.push("### Add when…", ...pick.when.map((item) => line(item, ` (when: ${item.detail.replace(/\.$/, "")})`)));
  return `${out.join("\n")}\n`;
}

/** `?type=&phase=` → ids the picker knows; anything unknown falls back to the default (no error, spec 007). */
export function parseQuery(search: string, phaseSlugs: readonly string[]): { type: ProjectTypeId; phase: string } {
  const params = new URLSearchParams(search);
  const type = params.get("type");
  const phase = params.get("phase");
  return {
    type: (PROJECT_TYPE_IDS as readonly string[]).includes(type ?? "") ? (type as ProjectTypeId) : DEFAULT_TYPE,
    phase: phase && phaseSlugs.includes(phase) ? phase : DEFAULT_PHASE,
  };
}

/** Where a row's link goes: its template in the gallery, else its entry in the kit's file guide on GitHub. */
export function linkFor(content: KitContent, rule: { files: readonly string[]; label: Inline }): { href: string; external: boolean } {
  for (const file of rule.files) {
    const name = file.replace(/\/$/, "").split("/").pop();
    const template =
      content.templates.find((t) => t.fileName === name) ??
      (file.includes("/specs/") ? content.templates.find((t) => t.slug === "spec") : undefined) ??
      (file.includes("/decisions/") ? content.templates.find((t) => t.slug === "adr") : undefined);
    if (template) return { href: templateHref(template.fileName), external: false };
  }
  const label = plain(rule.label).toLowerCase();
  const entry = content.fileGuide.entries.find((e) => {
    const names = e.heading.split(/ — | \(/)[0].split(" / ").map((s) => s.trim().toLowerCase());
    return rule.files.some((f) => names.includes(f.toLowerCase())) || label.startsWith(e.heading.toLowerCase());
  });
  return { href: entry ? `${content.fileGuide.url}#${entry.anchor}` : content.fileGuide.url, external: true };
}

export interface PickerEntry extends PickItem {
  href: string;
  external: boolean;
}

export interface PickerAnswer {
  type: ProjectTypeId;
  phase: string;
  now: PickerEntry[];
  when: PickerEntry[];
  skip: PickerEntry[];
  checklist: string;
}

export interface PickerData {
  types: { id: ProjectTypeId; label: string }[];
  phases: { id: string; name: string; number: number }[];
  /** Every type × phase, rendered at build time so the picker works without JS (spec 007, K10). */
  answers: PickerAnswer[];
  /** selection.md on GitHub at the pinned commit: its Situational section, which the picker doesn't cover. */
  situationalUrl: string;
}

/** All the picker's answers for the page, from the kit at build time. Throws on any row it can't answer. */
export function pickerData(content: KitContent): PickerData {
  const { selection } = content;
  const types = selection.projectTypes.map((t) => ({ id: t.id, label: t.label }));
  const phases = selection.phases.map((p) => ({ id: phaseSlug(p.name), name: p.name, number: p.number }));
  if (!phases.some((p) => p.id === DEFAULT_PHASE)) {
    throw new KitContentError(SELECTION, `the picker opens on a "${DEFAULT_PHASE}" phase, which the kit no longer names`);
  }
  const link = (item: PickItem): PickerEntry => ({ ...item, ...linkFor(content, item) });
  const answers = types.flatMap((type) =>
    phases.map((phase) => {
      const pick = pickFiles(selection, type.id, phase.number);
      return {
        type: type.id,
        phase: phase.id,
        now: pick.now.map(link),
        when: pick.when.map(link),
        skip: pick.skip.map(link),
        checklist: checklist(pick, type.label, phase.name),
      };
    }),
  );
  return { types, phases, answers, situationalUrl: `${content.kit.repoUrl}/blob/${content.kit.commit}/${SELECTION}#situational` };
}

/** A type × phase pair as the page writes it: "saas:start". */
export const comboKey = (type: string, phase: string): string => `${type}:${phase}`;

/** One row as it shows in one group, with every type × phase pair it shows for (spec 007, P-rows). */
export interface PickerRow {
  entry: PickerEntry;
  /** The pairs this exact row shows for, in page order. */
  on: string[];
}

export interface PickerGroupRows {
  rows: PickerRow[];
  /** Each pair's row count, for the group heading. */
  counts: Record<string, number>;
}

export type PickerRows = Record<"now" | "when" | "skip", PickerGroupRows>;

/** Everything about a row that the page prints in a group: same signature, same markup. */
const signature = (e: PickerEntry): string => JSON.stringify([e.key, e.note, e.existing, e.detail, e.href, e.why, e.label]);

/**
 * The 20 answers folded into one list per group: a row written once with the pairs it shows for, so the page holds
 * each distinct row once instead of once per answer (spec 007, maintainer 2026-12-10: option 1). Every pair's rows,
 * read in list order, are exactly its answer in its own order, or this throws (a kit change the fold can't place).
 */
export function pickerRows(data: PickerData): PickerRows {
  const groups = ["now", "when", "skip"] as const;
  const out = {} as PickerRows;
  for (const g of groups) {
    const rows: PickerRow[] = [];
    const counts: Record<string, number> = {};
    for (const answer of data.answers) {
      const combo = comboKey(answer.type, answer.phase);
      counts[combo] = answer[g].length;
      // each row goes after the previous row of this answer, so every answer keeps its own order
      let floor = -1;
      for (const entry of answer[g]) {
        const sig = signature(entry);
        let at = rows.findIndex((r, i) => i > floor && signature(r.entry) === sig);
        if (at < 0) {
          if (rows.some((r, i) => i <= floor && signature(r.entry) === sig)) {
            throw new KitContentError(SELECTION, `the picker can't keep one order for ${entry.key} in "${g}" across answers`);
          }
          rows.splice(floor + 1, 0, { entry, on: [] });
          at = floor + 1;
        }
        rows[at].on.push(combo);
        floor = at;
      }
    }
    // the check the page relies on: each pair, read in list order, is its answer
    for (const answer of data.answers) {
      const combo = comboKey(answer.type, answer.phase);
      const seen = rows.filter((r) => r.on.includes(combo)).map((r) => signature(r.entry));
      if (JSON.stringify(seen) !== JSON.stringify(answer[g].map(signature))) {
        throw new KitContentError(SELECTION, `the picker's folded "${g}" list doesn't match the ${combo} answer`);
      }
    }
    out[g] = { rows, counts };
  }
  return out;
}
