import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
// `z` re-exported from astro:content is deprecated in Astro 7; import zod
// (v4, which Astro bundles) directly instead.
import * as z from 'astro/zod';

/**
 * Both collections read content/ IN PLACE — nothing is copied into src/.
 * content/ stays the single source of truth; editing a .md updates the site.
 */

/** The three standalone pages: introduction, roadmap, decision guide. */
const pages = defineCollection({
  loader: glob({ base: './content', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
  }),
});

/**
 * The architecture lessons. Every field below is present in every file;
 * the schema is strict so that a typo or a missing field fails the build
 * loudly rather than rendering a broken card.
 */
const architectures = defineCollection({
  loader: glob({ base: './content/architectures', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    // No upper bound: an upper bound has to be edited every time a lesson is
    // added, which is exactly how `max(22)` blocked the 23rd one.
    order: z.number().int().min(1),
    // No upper bound, for the same reason `order` has none: a cap has to be
    // edited every time a level is added, which is exactly how max(6) blocked
    // Level 7 ("AI-era architectures").
    level: z.number().int().min(1),
    level_name: z.string(),
    category: z.string(),
    one_liner: z.string(),
    analogy: z.string(),
  }),
});

export const collections = { pages, architectures };
