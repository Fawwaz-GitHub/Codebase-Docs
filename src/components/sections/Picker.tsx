import type { CSSProperties } from "react";
import { trackAttrs } from "@/content/analytics";
import type { Inline } from "@/content/kit/schema";
import { DEFAULT_PHASE, DEFAULT_TYPE, type PickerAnswer, type PickerData, type PickerEntry } from "@/content/picker";
import { Badge } from "@/components/ui/Badge";
import { PickerSync } from "@/components/sections/PickerSync";

/**
 * The file picker (spec 007). Every answer (type × phase) comes from the kit's selection.md at build time
 * (src/content/picker.ts) and is in the HTML; CSS shows the one whose radios are checked, so it works
 * without JS. PickerSync (client) adds the URL query and the copy button.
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

function Item({ entry, group }: { entry: PickerEntry; group: "now" | "when" | "skip" }) {
  const tag = group === "now" ? (entry.existing ? "should already exist" : entry.note) : "";
  return (
    <li>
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

function Answer({ answer, typeLabel, phaseName }: { answer: PickerAnswer; typeLabel: string; phaseName: string }) {
  return (
    <div className="picker__answer" data-type={answer.type} data-phase={answer.phase} aria-label={`${typeLabel} · ${phaseName}`} role="group">
      {GROUPS.map((g) => (
        <div className={`picker__group picker__group--${g.key}`} key={g.key}>
          <h3>
            {g.title} <span className="picker__count">· {answer[g.key].length}</span>
          </h3>
          {answer[g.key].length ? (
            <ul className="picker__list" role="list">
              {answer[g.key].map((entry) => (
                <Item entry={entry} group={g.key} key={entry.key} />
              ))}
            </ul>
          ) : (
            <p className="picker__empty">{g.empty}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export function Picker({ data }: { data: PickerData }) {
  // one rule per choice hides the answers of the unchecked ones (ids come from the kit: lower-case slugs)
  const css = [
    ...data.types.map((t) => `.picker:has(#pk-type-${t.id}:not(:checked)) .picker__answer[data-type="${t.id}"]`),
    ...data.phases.map((p) => `.picker:has(#pk-phase-${p.id}:not(:checked)) .picker__answer[data-phase="${p.id}"]`),
  ].join(",\n");
  const label = (id: string) => data.types.find((t) => t.id === id)?.label ?? id;
  const name = (id: string) => data.phases.find((p) => p.id === id)?.name ?? id;

  return (
    <section className="section picker" id="picker" aria-labelledby="picker-h" style={{ "--h": 2 } as CSSProperties}>
      <style>{`${css} { display: none; }`}</style>
      <div className="wrap">
        <div className="section-head">
          <h2 id="picker-h">Which files does your project need?</h2>
          <p className="lede">Pick a project type and phase. The answer comes from the kit&rsquo;s own selection guide.</p>
        </div>
        <div className="frame picker__tool">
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
            {data.answers.map((a) => (
              <Answer answer={a} typeLabel={label(a.type)} phaseName={name(a.phase)} key={`${a.type}:${a.phase}`} />
            ))}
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
