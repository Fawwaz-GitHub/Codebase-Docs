/**
 * Kit content for the page, already parsed and validated at build time by `pnpm content`.
 * Import from here in Server Components; never read kit/ from a component.
 */
import generated from "./generated/kit.json";
import type { KitContent } from "./kit/schema";

export const kitContent = generated as KitContent;

export type * from "./kit/schema";
