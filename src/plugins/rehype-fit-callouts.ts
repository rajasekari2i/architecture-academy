import type { Element, ElementContent, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';
import { isLesson } from './is-lesson.js';

/**
 * Turns the "Purpose & use cases" markdown shape
 *
 *     **Good fit**
 *     - ...
 *     **Not a good fit**
 *     - ...
 *
 * into the two callouts from the approved design.
 *
 * NOTE ON COLOUR: "Good fit" is BLUE and "Not a good fit" is AMBER.
 * design-reference/README.md explicitly overrides the green/red pairing
 * mentioned in README-FOR-CLAUDE-CODE.md. Do not "fix" this back to green/red.
 */

type Tone = 'good' | 'bad';

const MATCHERS: Array<[RegExp, Tone, string]> = [
  [/^good fit$/i, 'good', 'Good fit'],
  [/^not a good fit$/i, 'bad', 'Not a good fit'],
];

function isElement(node: ElementContent, tag?: string): node is Element {
  return node.type === 'element' && (tag === undefined || node.tagName === tag);
}

/** A paragraph whose entire content is a single <strong>. */
function soleStrongText(node: ElementContent): string | null {
  if (!isElement(node, 'p')) return null;
  const kids = node.children.filter(
    (c) => !(c.type === 'text' && c.value.trim() === ''),
  );
  if (kids.length !== 1) return null;
  const only = kids[0];
  if (!only || !isElement(only, 'strong')) return null;
  return toString(only).trim();
}

const ICON: Record<Tone, Element> = {
  good: {
    type: 'element',
    tagName: 'svg',
    properties: {
      'aria-hidden': 'true', width: 16, height: 16, viewBox: '0 0 16 16',
      fill: 'none', stroke: 'currentColor', strokeWidth: '2',
      strokeLinecap: 'round', strokeLinejoin: 'round',
    },
    children: [{
      type: 'element', tagName: 'path',
      properties: { d: 'M3 8.5 L6.5 12 L13 4.5' }, children: [],
    }],
  },
  bad: {
    type: 'element',
    tagName: 'svg',
    properties: {
      'aria-hidden': 'true', width: 16, height: 16, viewBox: '0 0 16 16',
      fill: 'none', stroke: 'currentColor', strokeWidth: '2',
      strokeLinecap: 'round', strokeLinejoin: 'round',
    },
    children: [{
      type: 'element', tagName: 'path',
      properties: { d: 'M4 4 L12 12 M12 4 L4 12' }, children: [],
    }],
  },
};

export function rehypeFitCallouts() {
  return (tree: Root, file: VFile) => {
    if (!isLesson(file)) return;

    visit(tree, 'element', (node: Element) => {
      const kids = node.children as ElementContent[];
      const out: ElementContent[] = [];
      let changed = false;

      for (let i = 0; i < kids.length; i += 1) {
        const child = kids[i]!;
        const label = soleStrongText(child);
        const match = label
          ? MATCHERS.find(([re]) => re.test(label))
          : undefined;

        // Needs a following <ul> to be a fit list.
        let listIndex = i + 1;
        while (
          listIndex < kids.length &&
          kids[listIndex]!.type === 'text' &&
          (kids[listIndex] as { value: string }).value.trim() === ''
        ) {
          listIndex += 1;
        }
        const list = kids[listIndex];

        if (match && list && isElement(list, 'ul')) {
          const [, tone, title] = match;
          out.push({
            type: 'element',
            tagName: 'div',
            properties: { className: ['fit', `fit--${tone}`] },
            children: [
              {
                type: 'element',
                tagName: 'p',
                properties: { className: ['fit__title'] },
                children: [
                  {
                    type: 'element',
                    tagName: 'span',
                    properties: { className: ['fit__icon'] },
                    children: [ICON[tone]],
                  },
                  { type: 'text', value: title },
                ],
              },
              list,
            ],
          });
          i = listIndex;
          changed = true;
          continue;
        }

        out.push(child);
      }

      if (changed) {
        node.children = out;
        // Wrap consecutive callouts in a two-up grid.
        const grouped: ElementContent[] = [];
        let run: Element[] = [];
        const flush = () => {
          if (run.length === 0) return;
          grouped.push({
            type: 'element',
            tagName: 'div',
            properties: { className: ['fit-grid'] },
            children: run as ElementContent[],
          });
          run = [];
        };
        for (const child of node.children as ElementContent[]) {
          const isCallout =
            isElement(child) &&
            Array.isArray(child.properties?.className) &&
            (child.properties.className as string[]).includes('fit');
          if (isCallout) run.push(child as Element);
          else if (child.type === 'text' && child.value.trim() === '') continue;
          else { flush(); grouped.push(child); }
        }
        flush();
        node.children = grouped;
      }
    });
  };
}

export default rehypeFitCallouts;
