/** The page anchor of a template (spec 008, G8): `#templates/AGENTS.md`. Every link to a template uses this. No imports: client code uses it. */
export const templateHref = (fileName: string): string => `#templates/${fileName}`;
