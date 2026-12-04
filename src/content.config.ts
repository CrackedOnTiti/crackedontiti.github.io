import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Moving a project between sections must only require editing `status`.
export const projectStatuses = ['featured', 'built', 'building', 'origins'] as const;

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
    .object({
      title: z.string(),
      slug: z.string(),
      status: z.enum(projectStatuses),
      role: z.string(),
      /** Team size, 1 = solo. Never names. Omit only while unknown, with a content TODO in the file. */
      team: z.number().int().positive().optional(),
      stack: z.array(z.string()).min(1),
      period: z.string(),
      /** Public links only. Unknown keys (e.g. `demo`) fail the build on purpose. */
      links: z
        .strictObject({
          repo: z.url().optional(),
          docs: z.url().optional(),
          devpost: z.url().optional(),
          devlogs: z.url().optional(),
          /** Outbound link to a video page. Never embedded (CSP, and blocked in China). */
          video: z.url().optional(),
        })
        .default({}),
      /** No public code: shows a note instead of a repo link. */
      closedSource: z.enum(['private', 'proprietary']).optional(),
      /** Repo exists but must not be linked yet (e.g. README rewrite pending). */
      hideRepoUntil: z.string().optional(),
      order: z.number().int(),
      /** Detail page lede and meta description. */
      summary: z.string(),
      /** Home page (Work tab). The kicker above the title, e.g. "Internship · 2026". */
      tag: z.string(),
      /** One line under the title. */
      tagline: z.string(),
      /** The paragraph opening the expanded panel / carousel slide. */
      intro: z.string(),
      /** "How it works" steps, left to right (featured only). A step can carry a one-line detail. */
      flow: z.array(z.union([z.string(), z.object({ title: z.string(), detail: z.string() })])).default([]),
      /** One line under the flow when the chips simplify a branch (e.g. events that skip a stage). */
      flowNote: z.string().optional(),
      /** Extra diagram (src/diagrams/specs.mjs) shown in the expanded panel after the flow. */
      panelDiagram: z.string().optional(),
      /** "What I did" (featured) or the key points (carousel). */
      highlights: z.array(z.string()).min(1),
      /** Short state shown in the facts, e.g. "Shipped", "Rewrite in progress". */
      state: z.string(),
      /** Two-letter monogram on the featured row. */
      monogram: z.string().max(2).optional(),
      /**
       * Project logo (square-ish, transparent). Decorative: always shown next to the project name,
       * so it carries no alt text. Replaces the monogram on the featured row.
       */
      logo: image().optional(),
      /** Describes the media still to come; shown as a neutral placeholder while `media` is empty. */
      mediaPlaceholder: z.string().optional(),
      /** One line that must always be visible (e.g. a legal or scope disclaimer). */
      note: z.string().optional(),
      /**
       * Screenshots and terminal captures, lead first. Images: no client or real user data, alt text
       * required. Terminals: a file name in src/assets/terminal/ (verbatim output), shown as text.
       */
      media: z
        .array(
          z.union([
            z.strictObject({ image: image(), alt: z.string().min(1), caption: z.string().optional() }),
            z.strictObject({ terminal: z.string().regex(/^[a-z0-9-]+$/), title: z.string(), caption: z.string().optional() }),
          ]),
        )
        .default([]),
      /** Wide header image for the write-up page (featured only). Alt text required. */
      cover: z.strictObject({ image: image(), alt: z.string().min(1) }).optional(),
      /** Write-up heading over the media; "Seen running" unless the media is not the product running. */
      mediaHeading: z.string().default('Seen running'),
      /** Non-featured project with its own write-up page (the Markdown body). Featured ones always have one. */
      writeup: z.boolean().optional(),
      /** One line shown under the media, wherever it appears (e.g. a rights note). */
      mediaNote: z.string().optional(),
    })
    .refine((p) => p.status !== 'featured' || (p.flow.length > 0 && !!p.monogram), {
      message: 'featured projects need flow and monogram',
    })
    .refine((p) => !(p.closedSource && p.links.repo), {
      message: 'closedSource projects cannot have links.repo',
    })
    .refine((p) => !(p.hideRepoUntil && p.links.repo), {
      message: 'hideRepoUntil is set: remove links.repo until the condition is met',
    }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z.object({
    role: z.string(),
    org: z.string(),
    location: z.string().optional(),
    period: z.string(),
    order: z.number().int(),
    summary: z.string(),
    /** Short lines; the lead role (order 1) shows them as a grid. */
    highlights: z.array(z.string()).default([]),
    /** Links the role to a project write-up instead of describing it twice. */
    project: reference('projects').optional(),
  }),
});

// Open-source projects I contribute to. Merged work only; mergedPrs is maintained by hand (no API calls).
const contributions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/contributions' }),
  schema: z.strictObject({
    name: z.string(),
    /** owner/name on GitHub. The "My merged PRs" link is built from it. */
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
    projectUrl: z.url(),
    /** One line: what the project is. */
    description: z.string(),
    /** One line: what I work on there. */
    focus: z.string(),
    tech: z.array(z.string()).min(1),
    mergedPrs: z.number().int().positive(),
    order: z.number().int(),
  }),
});

export const collections = { projects, experience, contributions };
