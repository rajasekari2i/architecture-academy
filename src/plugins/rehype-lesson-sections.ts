import type { Element, ElementContent, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import GithubSlugger from 'github-slugger';
import type { VFile } from 'vfile';
import { isLesson } from './is-lesson.js';

/**
 * Restructures a rendered architecture lesson so it matches the approved
 * lesson template (design-reference/Hexagonal.dc.html) without touching the
 * markdown in content/.
 *
 * For each top-level <h2> it emits:
 *
 *   <section id="meaning" class="lesson-section" data-step="01">
 *     <p class="lesson-section__step">01</p>
 *     <h2 ...>What it means</h2>
 *     ...everything up to the next h2...
 *   </section>
 *
 * The ids are canonical where the heading is one of the seven the template
 * uses, and slugified otherwise — two lessons (06-onion, 12-soa) carry an
 * extra comparison heading, so numbering and ids are both computed, never
 * hardcoded to a fixed count.
 *
 * It also drops the leading <h1>: the page hero already renders the title.
 */

/** Canonical ids for the seven sections every lesson shares, in page order. */
const CANONICAL: Array<[RegExp, string]> = [
  [/^what it means/i, 'meaning'],
  [/^architecture diagram/i, 'diagram'],
  [/^layer[- ]by[- ]layer/i, 'layers'],
  [/^real[- ]world example/i, 'example'],
  [/^purpose/i, 'purpose'],
  [/^design principles/i, 'principles'],
  [/^how to explain it to a client/i, 'client'],
];

function canonicalId(heading: string, slugger: GithubSlugger): string {
  for (const [re, id] of CANONICAL) {
    if (re.test(heading.trim())) return id;
  }
  return slugger.slug(heading);
}

function isElement(node: ElementContent, tag?: string): node is Element {
  return node.type === 'element' && (tag === undefined || node.tagName === tag);
}

export function rehypeLessonSections() {
  return (tree: Root, file: VFile) => {
    if (!isLesson(file)) return;

    const slugger = new GithubSlugger();
    const children = tree.children as ElementContent[];

    // Drop the leading h1 — the lesson hero renders the title instead.
    const h1 = children.findIndex((n) => isElement(n, 'h1'));
    if (h1 !== -1) children.splice(h1, 1);

    const out: ElementContent[] = [];
    let current: Element | null = null;
    let step = 0;

    for (const node of children) {
      if (isElement(node, 'h2')) {
        const heading = toString(node);
        const id = canonicalId(heading, slugger);
        step += 1;
        const stepLabel = String(step).padStart(2, '0');

        // The heading keeps its own id too, so in-page anchors to either work.
        node.properties = { ...node.properties, id: `${id}-heading` };

        current = {
          type: 'element',
          tagName: 'section',
          properties: {
            id,
            className: ['lesson-section'],
            'data-step': stepLabel,
            'data-section': id,
          },
          children: [
            {
              type: 'element',
              tagName: 'p',
              properties: { className: ['lesson-section__step'], 'aria-hidden': 'true' },
              children: [{ type: 'text', value: stepLabel }],
            },
            node,
          ],
        };
        out.push(current);
        continue;
      }

      if (current) current.children.push(node);
      else out.push(node); // anything before the first h2 (there is none today)
    }

    // The approved design closes the client-explanation card with a prompt to
    // rehearse it; it is chrome, not content, so it is added here rather than
    // in the markdown.
    const client = out.find(
      (n) => isElement(n, 'section') && n.properties?.id === 'client',
    ) as Element | undefined;
    if (client) {
      client.children.push({
        type: 'element',
        tagName: 'p',
        properties: { className: ['practise'] },
        children: [
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['dot', 'pulse'], 'aria-hidden': 'true' },
            children: [],
          },
          { type: 'text', value: 'Practise saying this out loud in under 30 seconds.' },
        ],
      });
    }

    tree.children = out;
  };
}

export default rehypeLessonSections;
