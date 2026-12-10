import { STATEMENT_LABEL, statementHtml, type Statement as StatementData } from "@/content/statement";

/**
 * The statement section (spec 015, #context): one screen on the plain ground holding the kit's own opening words
 * (src/content/statement.ts), mounted as the dealt `word-highlight` moment exactly as the taste page model does
 * (assets/moments/_demo/in-page.html). Its inside is static HTML so the moment can split the words into spans
 * without React noticing. No nav link: the nav keeps its six.
 */
export function Statement({ data }: { data: StatementData }) {
  return (
    <section
      className="section statement"
      id="context"
      aria-label={STATEMENT_LABEL}
      data-moment="word-highlight"
      // the statement sits mid-screen, its foot about 70% down when the section's top meets the screen's: the last
      // word turns by 75%, so the section's top frame shows it finished (taste moments.md)
      data-moment-opts='{"to": 0.75}'
      dangerouslySetInnerHTML={{ __html: statementHtml(data) }}
    />
  );
}
