import { PROJECT_TYPE_IDS, type ProjectTypeId } from "./kit/project-types";

/*
 * The picker's defaults and its URL query (spec 007), apart from picker.ts so PickerSync (client) imports no
 * kit loader or schema: the browser gets these few lines, not zod (spec 014, 2026-12-10).
 */

export const DEFAULT_TYPE: ProjectTypeId = "saas";
export const DEFAULT_PHASE = "start";

/** `?type=client&phase=grow-maintain` → the pair to check; anything unknown falls back to the default. */
export function parseQuery(search: string, phaseSlugs: readonly string[]): { type: ProjectTypeId; phase: string } {
  const params = new URLSearchParams(search);
  const type = params.get("type");
  const phase = params.get("phase");
  return {
    type: (PROJECT_TYPE_IDS as readonly string[]).includes(type ?? "") ? (type as ProjectTypeId) : DEFAULT_TYPE,
    phase: phase && phaseSlugs.includes(phase) ? phase : DEFAULT_PHASE,
  };
}
