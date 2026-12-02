import type { Element, Parent, Root } from 'hast';
import { SKIP, visit } from 'unist-util-visit';

/**
 * Wraps every <table> in a horizontally scrollable, focusable container so
 * wide tables scroll inside their own box instead of forcing the whole page
 * to scroll sideways.
 */
export function rehypeTableScroll() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'table') return;
      if (index === undefined || !parent) return;

      const p = parent as Parent as Element;
      const cn = p.properties?.className;
      // Already wrapped — leave it alone (also stops us re-entering below).
      if (Array.isArray(cn) && (cn as string[]).includes('table-scroll')) return;

      p.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], tabindex: '0', role: 'region' },
        children: [node],
      };

      // Do not descend into the wrapper we just made.
      return [SKIP, index + 1];
    });
  };
}

export default rehypeTableScroll;
