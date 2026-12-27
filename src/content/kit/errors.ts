/** Thrown when kit content is missing or doesn't have the shape the site expects. Fails the build. */
export class KitContentError extends Error {
  constructor(
    /** Kit-relative path of the file that failed, e.g. "skills/codebase-docs/references/selection.md". */
    readonly file: string,
    message: string,
  ) {
    super(`${file}: ${message}`);
    this.name = "KitContentError";
  }
}
