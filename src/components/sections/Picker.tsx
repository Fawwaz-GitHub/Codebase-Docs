import type { CSSProperties } from "react";
import { trackAttrs } from "@/content/analytics";
import type { Inline } from "@/content/kit/schema";
import { comboKey, DEFAULT_PHASE, DEFAULT_TYPE, pickerRows, type PickerData, type PickerEntry, type PickerGroupRows } from "@/content/picker";
import { Badge } from "@/components/ui/Badge";
import { PickerSync } from "@/components/sections/PickerSync";

/**
 * The file picker (spec 007). Every answer (type × phase) comes from the kit's selection.md at build time
 * (src/content/picker.ts). The 20 answers are folded into one list per group (pickerRows): each distinct row is
 * written once with the pairs it shows for (data-on="saas:start …"), and one CSS rule per pair hides the rest, so
 * it works without JS (maintainer, 2026-12-10: option 1). PickerSync (client) adds the URL query and copy.
 */

function Label({ inline }: { inline: Inline }) {
  return (
    <>
      {inline.map((part, i) =>
        part.kind === "code" ? <Badge key={i} tone="file">{part.value}</Badge> : <span key={i}>{part.value}</span>,
      )}
    </>
  );
}

const text = (inline: Inline | null) => (inline ?? []).map((p) => p.value).join("");

function Item({ entry, group, on }: { entry: PickerEntry; group: "now" | "when" | "skip"; on: string[] }) {
  const tag = group === "now" ? (entry.existing ? "should already exist" : entry.note) : "";
  return (
    <li data-on={on.join(" ")}>
      <a className="picker__item" href={entry.href} {...(entry.external ? { rel: "noopener" } : {})}>
        <span className="picker__file">
          <Label inline={entry.label} />
          {tag ? <span className="picker__tag">{tag}</span> : null}
        </span>
        {entry.why ? <span className="picker__why">{text(entry.why)}</span> : null}
        {group === "when" ? <span className="picker__detail">When: {entry.detail}</span> : null}
        {group === "skip" && entry.detail ? <span className="picker__detail">{entry.detail}</span> : null}
      </a>
    </li>
  );
}

const GROUPS = [
  { key: "now", title: "Add now", empty: "Nothing new to add at this phase." },
  { key: "when", title: "Add when…", empty: "No files wait on a trigger at this phase." },
  { key: "skip", title: "Skip for now", empty: "Nothing to skip at this phase." },
] as const;

/** The pairs that share each value, so a count or an empty line is written once per value, not once per pair. */
function byValue(values: Record<string, number>): [number, string[]][] {
  const out = new Map<number, string[]>();
  for (const [combo, n] of Object.entries(values)) out.set(n, [...(out.get(n) ?? []), combo]);
  return [...out.entries()];
}

function Group({ g, rows }: { g: (typeof GROUPS)[number]; rows: PickerGroupRows }) {
  const empty = Object.entries(rows.counts).filter(([, n]) => n === 0).map(([combo]) => combo);
  return (
    <div className={`picker__group picker__group--${g.key}`}>
      <h3>
        {g.title}{" "}
        {byValue(rows.counts).map(([n, on]) => (
          <span className="picker__count" data-on={on.join(" ")} key={n}>
            · {n}
          </span>
        ))}
      </h3>
      <ul className="picker__list" role="list">
        {rows.rows.map((r, i) => (
          <Item entry={r.entry} group={g.key} on={r.on} key={i} />
        ))}
      </ul>
      {empty.length ? (
        <p className="picker__empty" data-on={empty.join(" ")}>
          {g.empty}
        </p>
      ) : null}
    </div>
  );
}

export function Picker({ data }: { data: PickerData }) {
  // one rule per checked pair hides every row, count and empty line not written for it (ids are the kit's slugs)
  const css = data.types
    .flatMap((t) =>
      data.phases.map((p) => `.picker:has(#pk-type-${t.id}:checked):has(#pk-phase-${p.id}:checked) [data-on]:not([data-on~="${comboKey(t.id, p.id)}"])`),
    )
    .join(",\n");
  const rows = pickerRows(data);

  return (
    <section className="section picker" id="picker" aria-labelledby="picker-h" style={{ "--h": 2 } as CSSProperties}>
      <style>{`${css} { display: none; }`}</style>
      <div className="wrap">
        <div className="section-head">
          <h2 id="picker-h">Which files does your project need?</h2>
          <p className="lede">Pick a project type and phase. The answer comes from the kit&rsquo;s own selection guide.</p>
        </div>
        <div className="frame picker__tool fill">
          <div className="picker__bar">
            <form className="picker__controls" aria-label="Project">
              <fieldset className="picker__set">
                <legend>Project type</legend>
                <div className="picker__pills">
                  {data.types.map((t) => (
                    <label className="tab picker__pill" key={t.id}>
                      <input className="sr-only" type="radio" name="type" value={t.id} id={`pk-type-${t.id}`} {...trackAttrs("picker_select", { field: "type", value: t.id })} defaultChecked={t.id === DEFAULT_TYPE} />
                      {t.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="picker__set">
                <legend>Phase</legend>
                <div className="picker__pills">
                  {data.phases.map((p) => (
                    <label className="tab picker__pill" key={p.id}>
                      <input className="sr-only" type="radio" name="phase" value={p.id} id={`pk-phase-${p.id}`} {...trackAttrs("picker_select", { field: "phase", value: p.id })} defaultChecked={p.id === DEFAULT_PHASE} />
                      {p.name}
                    </label>
                  ))}
                </div>
              </fieldset>
            </form>
            <PickerSync
              phaseIds={data.phases.map((p) => p.id)}
              checklists={Object.fromEntries(data.answers.map((a) => [`${a.type}:${a.phase}`, a.checklist]))}
            />
          </div>
          <div className="picker__answers">
            <div className="picker__answer" role="group" aria-label="The files for the checked project type and phase">
              {GROUPS.map((g) => (
                <Group g={g} rows={rows[g.key]} key={g.key} />
              ))}
            </div>
          </div>
        </div>
        <p className="picker__foot">
          Later phases add more files: pick one to see them. One-off files are in the kit&rsquo;s{" "}
          <a className="link" href={data.situationalUrl} rel="noopener">
            situational list
          </a>
        </p>
      </div>
    </section>
  );
}
