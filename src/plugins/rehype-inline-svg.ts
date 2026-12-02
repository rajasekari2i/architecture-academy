import type { Element, Root, RootContent } from 'hast';
import { fromHtml } from 'hast-util-from-html';

/**
 * `raw` nodes come from mdast-util-to-hast and are not part of hast's own
 * content union, so they are declared here rather than imported.
 */
interface RawNode {
  type: 'raw';
  value: string;
}
type Content = RootContent | RawNode;

function isRaw(node: Content): node is RawNode {
  return (node as { type: string }).type === 'raw';
}

/**
 * Parses hand-authored inline `<svg>` blocks in markdown into real hast
 * elements, so rehype-diagram-frames can frame them like a Mermaid diagram.
 *
 * Astro leaves raw HTML in markdown as `raw` nodes, which the later plugins
 * cannot see. Running rehype-raw over the whole tree would fix that, but it
 * re-serialises and re-parses everything — including the SVGs rehype-mermaid
 * has already produced, which risks mangling their namespaces. This converts
 * only the raw nodes that are an `<svg>`, and leaves everything else alone.
 *
 * Used by the Onion and Clean lessons, whose concentric rings and circles
 * cannot be expressed in Mermaid (it has no concentric shapes).
 */
export function rehypeInlineSvg() {
  return (tree: Root) => {
    const convert = (parent: Root | Element) => {
      const kids = parent.children as Content[];
      let changed = false;

      const out = kids.map((child): Content => {
        if (!isRaw(child)) return child;
        const value = child.value.trim();
        if (!value.startsWith('<svg')) return child;

        const parsed = fromHtml(value, { fragment: true, space: 'svg' });
        const svg = parsed.children.find(
          (n): n is Element => n.type === 'element' && n.tagName === 'svg',
        );
        if (!svg) return child;

        // A markdown HTML block runs until a blank line, so text written
        // directly under </svg> ends up inside this same raw node and would be
        // silently dropped. Fail loudly instead of losing content.
        const tail = value.slice(value.lastIndexOf('</svg>') + 6).trim();
        if (tail) {
          throw new Error(
            `rehype-inline-svg: content follows </svg> in the same markdown block ` +
            `and would be lost. Leave a blank line after </svg>. Found: ${tail.slice(0, 80)}`,
          );
        }

        changed = true;
        return svg;
      });

      if (changed) parent.children = out as typeof parent.children;

      for (const child of parent.children as Content[]) {
        if (!isRaw(child) && child.type === 'element') convert(child);
      }
    };

    convert(tree);
  };
}

export default rehypeInlineSvg;
