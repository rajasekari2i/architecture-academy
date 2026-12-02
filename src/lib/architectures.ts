import { getCollection, type CollectionEntry } from 'astro:content';

export type Architecture = CollectionEntry<'architectures'>;

/** Short labels used by the Architectures page filter chips (from Architectures.dc.html). */
export const LEVEL_SHORT: Record<number, string> = {
  1: 'Foundations',
  2: 'Core',
  3: 'Domains',
  4: 'Distributed',
  5: 'Events and data',
  6: 'Extreme scale',
};

export const TOTAL_LESSONS = 22;

/** All 22 lessons in roadmap order. */
export async function getArchitectures(): Promise<Architecture[]> {
  const all = await getCollection('architectures');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export interface LevelGroup {
  level: number;
  /** Long name, straight from the lessons' `level_name` frontmatter. */
  name: string;
  /** Short name for filter chips. */
  short: string;
  items: Architecture[];
}

/** The 22 lessons grouped into their six levels, in order. */
export async function getLevels(): Promise<LevelGroup[]> {
  const all = await getArchitectures();
  const byLevel = new Map<number, Architecture[]>();
  for (const a of all) {
    const list = byLevel.get(a.data.level) ?? [];
    list.push(a);
    byLevel.set(a.data.level, list);
  }
  return [...byLevel.entries()]
    .sort(([a], [b]) => a - b)
    .map(([level, items]) => ({
      level,
      name: items[0]!.data.level_name,
      short: LEVEL_SHORT[level] ?? items[0]!.data.level_name,
      items,
    }));
}

export interface Neighbours {
  prev: Architecture | null;
  next: Architecture | null;
  /** 1-based position in roadmap order. */
  position: number;
}

/** Previous/next along roadmap order for the lesson footer nav. */
export function neighboursOf(all: Architecture[], slug: string): Neighbours {
  const i = all.findIndex((a) => a.data.slug === slug);
  if (i === -1) return { prev: null, next: null, position: 0 };
  return {
    prev: i > 0 ? all[i - 1]! : null,
    next: i < all.length - 1 ? all[i + 1]! : null,
    position: i + 1,
  };
}

/** `/architectures/hexagonal` — the one place lesson URLs are built. */
export function lessonHref(slug: string): string {
  return `/architectures/${slug}`;
}

/**
 * How many diagrams the site actually renders.
 *
 * This used to be `lessons * 2 + 2`, which quietly went wrong the moment a
 * lesson stopped having exactly two diagrams — client-server now carries six
 * (one per tier) and MVC/MVP/MVVM four, so the home page advertised 46 when
 * the real figure was 51. Count the markdown instead of predicting it.
 *
 * Counted: the 22 lessons, the decision guide, and the roadmap. The roadmap is
 * the odd one — roadmap.astro builds that page from structured data rather than
 * from `<Content />`, so its flowchart reaches the page through
 * `getRoadmapDiagram()` instead. It is still rendered, so it still counts.
 * `content/01-introduction.md` carries no diagrams.
 */
const DIAGRAM_RE = /^```mermaid|<svg/gm;

export async function getDiagramCount(): Promise<number> {
  const lessons = await getCollection('architectures');
  const pages = await getCollection('pages');
  const bodies = [...lessons, ...pages].map((e) => e.body ?? '');
  return bodies.reduce((n, body) => n + (body.match(DIAGRAM_RE) ?? []).length, 0);
}
