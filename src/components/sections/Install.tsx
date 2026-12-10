import { trackAttrs } from "@/content/analytics";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { KitInline } from "@/components/ui/KitInline";
import { Tabs } from "@/components/ui/Tabs";
import type { InstallData } from "@/content/install";

/*
 * Spec 010, #install. Three taste tabs (Claude Code · Claude app · Any other tool), then the kit's "Your first 5
 * minutes". Every step, command, prompt and file name is the kit README's (src/content/install.ts); the download is
 * the asset of the pinned version's release. From 1024 each step sits beside its command. Without JS the three panels
 * stack, each with its tab name as a heading.
 */

export const INSTALL_TABS = [
  { id: "install-claude-code", label: "Claude Code" },
  { id: "install-claude-app", label: "Claude app" },
  { id: "install-other", label: "Any other tool" },
] as const;

/** The tool's name over a panel; it shows only without JS, when the panels stack with no tab row. */
function PanelName({ children }: { children: string }) {
  return <h3 className="install__tool">{children}</h3>;
}

function Download({ download, variant }: { download: InstallData["download"]; variant: "primary" | "secondary" }) {
  return (
    <div className="install__download">
      <Button href={download.url} variant={variant} download={download.name} {...trackAttrs("install", { from: "install" })}>
        Download the skill
      </Button>
      <p className="install__meta">
        <code className="file">{download.name}</code>
        <span aria-hidden="true"> · </span>
        {download.tag}
        <span aria-hidden="true"> · </span>
        {download.size}
      </p>
    </div>
  );
}

/** One numbered row: the words on the left, the thing to do on the right (from 1024). */
function Step({ n, text, notes = [], children }: { n?: number; text: ReactNode; notes?: ReactNode[]; children: ReactNode }) {
  return (
    <li className="grid install__step" data-n={n}>
      <div className="span-6 install__words">
        <p className="install__text">{text}</p>
        {notes.map((note, i) => (
          <p key={i} className="install__note">
            {note}
          </p>
        ))}
      </div>
      <div className="span-6 install__do">{children}</div>
    </li>
  );
}

function ClaudeCode({ data }: { data: InstallData }) {
  const [download, unzip, ask, ...more] = data.steps;
  return (
    <>
      <PanelName>{INSTALL_TABS[0].label}</PanelName>
      <ol className="install__steps">
        <Step n={1} text={<KitInline inline={download!.text} />} notes={download!.notes.map((n, i) => <KitInline key={i} inline={n} />)}>
          <Download download={data.download} variant="primary" />
        </Step>
        {/* The ask step's note (what the skill then does) is left out: #how-it-works, just above, shows exactly that. */}
        {[unzip!, ask!, ...more].map((step, i) => (
          <Step key={i} n={i + 2} text={<KitInline inline={step.text} />} notes={step === ask ? [] : step.notes.map((n, j) => <KitInline key={j} inline={n} />)}>
            {step.code ? (
              <CodeBlock code={step.code.value} language={step.code.lang ?? undefined} label={i === 0 ? "Terminal command" : "Prompt for Claude"} wrap={i === 1} />
            ) : null}
          </Step>
        ))}
      </ol>
      <div className="grid install__alt">
        <p className="span-6 install__text">
          Or {data.plugin.label} <span className="install__aside"><KitInline inline={data.plugin.note} /></span>
        </p>
        <div className="span-6 install__do">
          <CodeBlock code={data.plugin.code.value} language={data.plugin.code.lang ?? undefined} label="Claude Code commands" />
        </div>
      </div>
    </>
  );
}

function ClaudeApp({ data }: { data: InstallData }) {
  return (
    <>
      <PanelName>{INSTALL_TABS[1].label}</PanelName>
      <div className="grid install__row">
        <p className="span-6 install__text">
          <KitInline inline={data.claudeApp} />
        </p>
        <div className="span-6 install__do">
          <Download download={data.download} variant="secondary" />
        </div>
      </div>
    </>
  );
}

function OtherTools({ data }: { data: InstallData }) {
  return (
    <>
      <PanelName>{INSTALL_TABS[2].label}</PanelName>
      <div className="grid install__row">
        <div className="span-6 install__words">
          <p className="install__text">
            <KitInline inline={data.otherTools} />
          </p>
          <ul className="install__files" role="list" aria-label="Templates to copy first">
            {data.otherToolsTemplates.map((t) => (
              <li key={t.file}>
                <a className="install__file" href={t.href}>
                  <Badge tone="file">{t.file}</Badge>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="span-6 install__do">
          <CodeBlock code={data.pointer.body.trimEnd()} language="markdown" title={data.pointer.file} wrap />
        </div>
      </div>
    </>
  );
}

export function Install({ data }: { data: InstallData }) {
  const panels = [<ClaudeCode key="cc" data={data} />, <ClaudeApp key="app" data={data} />, <OtherTools key="other" data={data} />];
  return (
    <section className="section install" id="install" aria-labelledby="install-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="install-h">Install the skill in 2 minutes</h2>
        </div>
        <Tabs
          label="Your tool"
          stackWithoutJs
          className="install__tabs"
          items={INSTALL_TABS.map((tab, i) => ({ id: tab.id, label: tab.label, content: panels[i] }))}
        />
        <div className="install__first">
          <h3 className="install__first-h">{data.firstMinutesTitle}</h3>
          <ol className="install__minutes">
            {data.firstMinutes.map((m) => (
              <li key={m.file}>
                <a className="install__file" href={m.href}>
                  <Badge tone="file">{m.file}</Badge>
                </a>
                <span className="install__why">
                  <KitInline inline={m.text} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
