import { getCollection, render, type CollectionEntry } from 'astro:content';
import { getArchitectures, lessonHref, LEVEL_SHORT } from './architectures';
import { smartQuotes } from './typography';
import { buildToc } from './toc';
import { splitSections, markdownToText } from './markdown-text';

/**
 * Flat index for the ⌘K palette, emitted as a static JSON file at build time
 * (see src/pages/search.json.ts).
 *
 * Covers every page: titles, one-liners, analogies, every H2/H3 heading, and
 * — since the Design principles sections landed — the full body prose of each
 * section. Body text is attached to the heading entry it belongs to rather
 * than indexed as separate documents, so a match on "idempotent" surfaces the
 * section that actually discusses it, with a snippet.
 */
export interface SearchDoc {
  /** 'lesson' | 'page' | 'heading' — drives the badge in the palette. */
  kind: 'lesson' | 'page' | 'heading';
  title: string;
  /** Secondary line: one-liner, analogy, or the parent page for a heading. */
  detail: string;
  url: string;
  /** Short label on the right (e.g. "L2 Core"). */
  badge: string;
  /** Lowercased text the query is matched against. */
  haystack: string;
  /** Section prose, used to build a highlighted snippet. Omitted when empty. */
  text?: string;
}

/** `detail` may be a function so a count can be derived rather than written out. */
const STANDALONE: Array<{
  slug: string;
  url: string;
  title: string;
  detail: string | ((ctx: { levels: number }) => string);
}> = [
  {
    slug: 'introduction',
    url: '/introduction',
    title: 'What is Software Architecture?',
    detail: 'The blueprint idea, quality attributes and the trade-off mindset.',
  },
  {
    slug: 'roadmap',
    url: '/roadmap',
    title: 'Architecture Learning Roadmap',
    detail: ({ levels }) => `${levels} levels, in the order that makes each new idea make sense.`,
  },
  {
    slug: 'decision-guide',
    url: '/decision-guide',
    title: 'Decision Guide',
    detail: 'Match a business to an architecture, then explain the choice.',
  },
];

/** Keeps the payload sane: enough context for a snippet, not the whole essay. */
const MAX_TEXT = 1200;

function doc(d: Omit<SearchDoc, 'haystack'>, extra = ''): SearchDoc {
  const text = d.text ? d.text.slice(0, MAX_TEXT) : undefined;
  return {
    ...d,
    ...(text ? { text } : {}),
    haystack: `${d.title} ${d.detail} ${d.badge} ${extra} ${text ?? ''}`.toLowerCase(),
  };
}

/** Section prose keyed by heading text, for one markdown document. */
function sectionTextByHeading(body: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const s of splitSections(body)) {
    if (s.heading) map.set(s.heading.trim(), s.text);
  }
  return map;
}

export async function buildSearchIndex(): Promise<SearchDoc[]> {
  const out: SearchDoc[] = [];

  // --- the lessons, plus their sections ---
  const lessons = await getArchitectures();
  for (const entry of lessons) {
    const d = entry.data;
    const url = lessonHref(d.slug);
    const badge = `L${d.level} ${LEVEL_SHORT[d.level] ?? ''}`.trim();
    const sections = sectionTextByHeading(entry.body ?? '');

    out.push(
      doc(
        { kind: 'lesson', title: d.title, detail: smartQuotes(d.one_liner), url, badge },
        `${d.category} ${d.analogy} ${d.level_name}`,
      ),
    );

    // Lesson sections are re-ided by rehype-lesson-sections (meaning, diagram,
    // layers, …), so reuse buildToc — the single place that mapping lives — to
    // get anchors that actually resolve.
    const { headings } = await render(entry);
    const toc = buildToc(headings, { withCheck: false });
    for (const item of toc) {
      out.push(
        doc(
          {
            kind: 'heading',
            // The heading as written — more informative, and keeps words the
            // rail's shortened label drops.
            title: item.text,
            detail: d.title,
            url: `${url}#${item.id}`,
            badge: 'Section',
            text: sections.get(item.text.trim()),
          },
          item.label,
        ),
      );
    }
  }

  // --- the three standalone pages, plus their sections ---
  const pages = await getCollection('pages');
  const levelCount = new Set(lessons.map((l) => l.data.level)).size;
  for (const meta of STANDALONE) {
    const detail = typeof meta.detail === 'function' ? meta.detail({ levels: levelCount }) : meta.detail;
    const entry = pages.find((p) => p.data.slug === meta.slug) as
      | CollectionEntry<'pages'>
      | undefined;

    out.push(doc({ kind: 'page', title: meta.title, detail, url: meta.url, badge: 'Page' }));
    if (!entry) continue;

    const sections = sectionTextByHeading(entry.body ?? '');
    const { headings } = await render(entry);
    for (const h of headings) {
      if (h.depth !== 2 && h.depth !== 3) continue;
      out.push(
        doc({
          kind: 'heading',
          title: h.text,
          detail: meta.title,
          url: `${meta.url}#${h.slug}`,
          badge: 'Section',
          text: sections.get(h.text.trim()) ?? markdownToText(h.text),
        }),
      );
    }
  }

  return out;
}
