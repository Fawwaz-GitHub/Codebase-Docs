import { z } from "zod";

/**
 * Shapes of the kit content the site renders (ADR-0001).
 * The parsers produce these; `build-content.ts` validates against them and fails the build on any mismatch.
 */

/** A run of inline Markdown, kept just rich enough to render file names in mono. */
export const InlineSchema = z.array(
  z.object({
    kind: z.enum(["text", "code", "strong", "emphasis"]),
    value: z.string(),
  }),
);

export const PROJECT_TYPE_IDS = ["client", "saas", "open-source", "internal", "library"] as const;
export const ProjectTypeIdSchema = z.enum(PROJECT_TYPE_IDS);

export const ProjectTypeSchema = z.object({
  id: ProjectTypeIdSchema,
  /** Label as the kit's Phases table writes it, e.g. "Client work". */
  label: z.string().min(1),
});

export const PhaseSchema = z.object({
  /** 0–3, from the "Phases" table and the "## Phase N — …" headings. */
  number: z.number().int().min(0),
  /** e.g. "Start", "First version". */
  name: z.string().min(1),
  /** What this phase looks like for each project type, e.g. client → "Kickoff". */
  byType: z.record(ProjectTypeIdSchema, z.string().min(1)),
});

/**
 * How strongly a file applies to one project type.
 * "yes" ✅ · "should" · "conditional" (e.g. "If users"; a `when` cell takes the row's When text) · "no" (—, with any reason after it).
 */
export const ApplicabilitySchema = z.object({
  level: z.enum(["yes", "should", "conditional", "no"]),
  /** The cell's wording without the ✅, e.g. "critical", "If users", "Per contract". */
  note: z.string(),
});

export const FileRuleSchema = z.object({
  /** File names / paths named in the row, e.g. ["docs/specs/NNN-name/"]. */
  files: z.array(z.string().min(1)).min(1),
  /** The row's File cell as inline Markdown (it can hold several files and a remark). */
  label: InlineSchema,
  /** When to add it. Phase tables with one "When" column apply it to every project type. */
  when: InlineSchema.nullable(),
  /** Extra notes column, where the table has one. */
  notes: InlineSchema.nullable(),
  /** Per-type applicability, for phase tables split by project type; otherwise null (applies to all). */
  byType: z.record(ProjectTypeIdSchema, ApplicabilitySchema).nullable(),
  /** The row's one-line "Why", where the table has that column. */
  why: InlineSchema.nullable(),
});

export const PhaseFilesSchema = z.object({
  phase: z.number().int().min(0),
  /** Heading as written, e.g. "Phase 0 — every project". */
  heading: z.string().min(1),
  rules: z.array(FileRuleSchema).min(1),
});

export const SituationalSchema = z.object({
  file: z.string().min(1),
  note: z.string(),
});

export const SelectionSchema = z.object({
  projectTypes: z.array(ProjectTypeSchema).length(PROJECT_TYPE_IDS.length),
  phases: z.array(PhaseSchema).min(1),
  filesByPhase: z.array(PhaseFilesSchema).min(1),
  situational: z.array(SituationalSchema).min(1),
  usuallySkip: InlineSchema.min(1),
});

export const TemplateSchema = z.object({
  /** e.g. "agents-md", "adr". */
  slug: z.string().regex(/^[a-z0-9-]+$/),
  /** File name in the kit, e.g. "AGENTS.md", "adr.md". */
  fileName: z.string().regex(/\.md$/),
  /** First heading, e.g. "AGENTS.md" or "ADR-NNNN: <Decision as a short statement>". */
  title: z.string().min(1),
  /** Raw Markdown, exactly as in the kit. */
  body: z.string().min(1),
  lineCount: z.number().int().positive(),
  /** Link to the file on GitHub at the pinned commit. */
  githubUrl: z.url(),
});

export const KitContentSchema = z.object({
  kit: z.object({
    /** From kit/.claude-plugin/plugin.json. */
    version: z.string().regex(/^\d+\.\d+\.\d+/),
    /** The submodule commit the site was built from. */
    commit: z.string().regex(/^[0-9a-f]{40}$/),
    repoUrl: z.url(),
    /** From the first line of kit/LICENSE, e.g. "MIT". */
    license: z.string().min(1),
  }),
  /** The skill's steps, from SKILL.md's "## Step N — Name" headings (the hero's small card, spec 003). */
  skillSteps: z.array(z.string().min(1)).min(1),
  /** SKILL.md itself (spec 009): its jobs in order, its headings and its text, for the site's source checks. */
  skill: z.object({
    url: z.url(),
    jobs: z.array(z.string().min(1)).min(1),
    headings: z.array(z.string()),
    text: z.string().min(1),
  }),
  templates: z.array(TemplateSchema).min(1),
  selection: SelectionSchema,
  /**
   * Filled examples by template (spec 008), from the kit README's table: null when the kit declares none (before
   * that table existed). Each body is the file exactly as in the kit.
   */
  examples: z
    .array(
      z.object({
        template: z.string().regex(/\.md$/),
        /** Repo-relative, e.g. "examples/sunrise-dental/docs/HANDOVER.md". */
        path: z.string().regex(/^examples\/[A-Za-z0-9._/-]+\.md$/),
        body: z.string().min(1),
        githubUrl: z.url(),
      }),
    )
    .nullable(),
  /**
   * The worked examples as runs of the skill (spec 009), from the kit README's Examples table: null while the table
   * has no Prompt and Files written columns. Each file body is exactly as in the kit.
   */
  exampleRuns: z
    .array(
      z.object({
        job: z.string().min(1),
        folder: z.string().regex(/^examples\/[A-Za-z0-9._-]+\/$/),
        shows: InlineSchema,
        prompt: z.string().min(1),
        treeUrl: z.url(),
        files: z
          .array(z.object({ path: z.string().min(1), body: z.string(), githubUrl: z.url() }))
          .min(1),
      }),
    )
    .nullable(),
  /** The file guide's headings and its URL at the pinned commit (spec 007: links for files with no template). */
  fileGuide: z.object({
    url: z.url(),
    entries: z.array(z.object({ heading: z.string().min(1), anchor: z.string().min(1) })).min(1),
  }),
  /** The guide's five layers of project context (spec 006), with a link to that section at the pinned commit. */
  layers: z.object({
    url: z.url(),
    items: z
      .array(z.object({ n: z.number().int().positive(), name: z.string().min(1), files: z.array(z.string().min(1)).min(1) }))
      .length(5),
  }),
});

export type Inline = z.infer<typeof InlineSchema>;
export type ProjectTypeId = z.infer<typeof ProjectTypeIdSchema>;
export type ProjectType = z.infer<typeof ProjectTypeSchema>;
export type Phase = z.infer<typeof PhaseSchema>;
export type Applicability = z.infer<typeof ApplicabilitySchema>;
export type FileRule = z.infer<typeof FileRuleSchema>;
export type PhaseFiles = z.infer<typeof PhaseFilesSchema>;
export type Selection = z.infer<typeof SelectionSchema>;
export type Template = z.infer<typeof TemplateSchema>;
export type KitExample = NonNullable<KitContent["examples"]>[number];
export type KitLayer = KitContent["layers"]["items"][number];
export type KitContent = z.infer<typeof KitContentSchema>;
export type KitExampleRun = NonNullable<KitContent["exampleRuns"]>[number];
