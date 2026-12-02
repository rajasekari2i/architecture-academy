import type { MarkdownHeading } from 'astro';

/**
 * Builds the sticky "On this page" rail for a lesson.
 *
 * Astro's `render()` gives us the raw H2/H3 headings. The lesson sections are
 * re-ided by rehype-lesson-sections (meaning, diagram, layers, …), so this
 * maps heading text onto those same canonical ids rather than Astro's slugs,
 * and inserts the knowledge check — which is a component, not markdown —
 * immediately before the client-explanation step, exactly as the design shows.
 */

const CANONICAL: Array<[RegExp, string, string]> = [
  [/^what it means/i, 'meaning', 'What it means'],
  [/^architecture diagram/i, 'diagram', 'Architecture diagram'],
  [/^layer[- ]by[- ]layer/i, 'layers', 'Layer by layer'],
  [/^real[- ]world example/i, 'example', 'Real-world example'],
  [/^purpose/i, 'purpose', 'Purpose and use cases'],
  [/^design principles/i, 'principles', 'Design principles'],
  [/^how to explain it to a client/i, 'client', 'Explain it to a client'],
];

export interface TocItem {
  id: string;
  /** Short label for the rail (the design shortens long headings). */
  label: string;
  /** The heading exactly as written in the markdown. Shortening it for the
   *  rail loses real words ("Layer-by-layer: eventual consistency"), which
   *  search still needs to match on. */
  text: string;
  /** "01".."07", or "✓" for the knowledge check. */
  marker: string;
  /** True for the interleaved knowledge-check entry. */
  isCheck?: boolean;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function buildToc(
  headings: MarkdownHeading[],
  opts: { withCheck: boolean },
): TocItem[] {
  const items: TocItem[] = [];
  let step = 0;

  for (const h of headings) {
    if (h.depth !== 2) continue;
    const text = h.text.trim();
    const hit = CANONICAL.find(([re]) => re.test(text));
    step += 1;
    const marker = String(step).padStart(2, '0');

    if (hit) {
      const [, id, label] = hit;
      // The knowledge check sits between "Purpose" and "Explain it to a client".
      if (id === 'client' && opts.withCheck) {
        items.push({
          id: 'check', label: 'Knowledge check', text: 'Knowledge check',
          marker: '✓', isCheck: true,
        });
      }
      items.push({ id, label, text, marker });
    } else {
      items.push({ id: slugify(text), label: text, text, marker });
    }
  }

  return items;
}
