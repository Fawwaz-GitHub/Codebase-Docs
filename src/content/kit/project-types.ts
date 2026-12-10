/*
 * The kit's five project types, as plain values with no zod (schema.ts builds its enum from them), so the picker's
 * client leaf can read them without shipping the schema library to the browser (spec 014, 2026-12-10).
 */
export const PROJECT_TYPE_IDS = ["client", "saas", "open-source", "internal", "library"] as const;
export type ProjectTypeId = (typeof PROJECT_TYPE_IDS)[number];
