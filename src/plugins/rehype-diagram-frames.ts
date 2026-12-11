import type { Element, ElementContent, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';

/**
 * Frames every build-time-rendered Mermaid SVG and attaches the explanation
 * that follows it, matching how the approved lesson design presents a diagram.
 *
 * In content/, each ```mermaid block is followed by a paragraph beginning
 * "**Explanation:**". The design (Hexagonal.dc.html) shows that prose in a
 * panel beneath the diagram behind "explain a part of the diagram" tabs.
 * Rather than author bespoke tab data for every lesson, we reuse the explanation
 * the markdown already carries, so every diagram gets the panel for free.
 *
 * This runs on ALL markdown, not just lessons: content/02-roadmap.md and
 * 03-decision-guide.md carry diagrams too, and an unframed Mermaid SVG renders
 * at its natural size and blows out the page.
 *
 * Output:
 *   <div class="diagram">
 *     <figure class="diagram__figure dots">
 *       <div class="diagram__scroll" role="img" aria-label="…">SVG</div>
 *     </figure>
 *     <div class="diagram__explain">…explanation prose…</div>
 *   </div>
 */

function isElement(node: ElementContent, tag?: string): node is Element {
  return node.type === 'element' && (tag === undefined || node.tagName === tag);
}

/**
 * Mermaid's output. Every <svg> reaching this plugin came from a ```mermaid
 * fence — markdown in content/ contains no other inline SVG — so the tag name
 * is a sufficient and robust test. (Matching on the aria-roledescription
 * attribute is not: hast's property key for it varies.)
 */
// Deliberately NOT a type predicate: callers have already narrowed to
// Element, and a second `node is Element` guard narrows the else-branch to
// `never`, which hides the <p>-wrapped case from the type checker.
function isMermaidSvg(node: ElementContent): boolean {
  // `data-framed` stops us re-entering a frame we just built — `visit` walks
  // into newly created nodes, which would otherwise recurse forever.
  return isElement(node, 'svg') && node.properties?.dataFramed === undefined;
}

/** The SVG arrives bare or wrapped in a single-child <p>, depending on position. */
function findSvg(node: ElementContent): Element | null {
  if (!isElement(node)) return null;
  if (isMermaidSvg(node)) return node;
  if (node.tagName === 'p' || node.tagName === 'div') {
    const kids = (node.children as ElementContent[]).filter(
      (c) => !(c.type === 'text' && c.value.trim() === ''),
    );
    const only = kids[0];
    if (kids.length === 1 && only && isElement(only) && isMermaidSvg(only)) return only;
  }
  return null;
}

/** True for a paragraph opening with a bold "Explanation" lead-in. */
function isExplanation(node: ElementContent): boolean {
  if (!isElement(node, 'p')) return false;
  const first = (node.children as ElementContent[]).find(
    (c) => !(c.type === 'text' && c.value.trim() === ''),
  );
  if (!first || !isElement(first, 'strong')) return false;
  return /^explanation/i.test(toString(first).trim());
}

function blank(node: ElementContent | undefined): boolean {
  if (!node) return false;
  // Astro emits `raw` nodes for the newlines around a raw HTML block, so a
  // whitespace-only raw node sits between a hand-authored <svg> and its
  // explanation paragraph. Treat those as blank too, or the panel never attaches.
  if (node.type === 'text' || (node as { type: string }).type === 'raw') {
    return String((node as { value?: string }).value ?? '').trim() === '';
  }
  return false;
}

export function rehypeDiagramFrames() {
  return (tree: Root) => {
    const frameChildren = (parent: Root | Element) => {
      const kids = parent.children as ElementContent[];
      if (!kids.some((k) => findSvg(k))) return;

      const out: ElementContent[] = [];
      let heading = '';

      for (let i = 0; i < kids.length; i += 1) {
        const child = kids[i]!;

        if (isElement(child, 'h1') || isElement(child, 'h2') || isElement(child, 'h3')) {
          heading = toString(child);
          out.push(child);
          continue;
        }

        const svg = findSvg(child);
        if (!svg) { out.push(child); continue; }

        // The wrapper carries the accessible name; the SVG itself is inert.
        svg.properties = {
          ...svg.properties,
          'aria-hidden': 'true',
          focusable: 'false',
          dataFramed: 'true',
        };

        const label = heading
          ? `Diagram: ${heading}. The explanation below describes it in words.`
          : 'Diagram. The explanation below describes it in words.';

        // The diagram's natural width, handed to CSS as --dw so a wide diagram
        // can scroll inside its frame rather than being squeezed into the
        // ~874px article column until its labels stop being readable. Narrow
        // diagrams are unaffected: --dw is their own width, so the floor is a
        // no-op. See `.diagram__scroll > svg` in lesson.css.
        const viewBox = String(svg.properties?.viewBox ?? '');
        const naturalWidth = Number(viewBox.split(/\s+/)[2]);
        const widthVar = Number.isFinite(naturalWidth) && naturalWidth > 0
          ? `--dw:${Math.round(naturalWidth)}px`
          : undefined;

        const frame: ElementContent[] = [
          {
            type: 'element',
            tagName: 'figure',
            properties: { className: ['diagram__figure', 'dots'] },
            children: [
              {
                type: 'element',
                tagName: 'div',
                properties: {
                  className: ['diagram__scroll'],
                  role: 'img',
                  'aria-label': label,
                  tabindex: '0',
                  ...(widthVar ? { style: widthVar } : {}),
                },
                children: [svg],
              },
            ],
          },
        ];

        // Absorb the following "**Explanation:** …" paragraph into the panel.
        let next = i + 1;
        while (blank(kids[next])) next += 1;

        const explain = kids[next];
        const panel: ElementContent[] = [];
        if (explain && isExplanation(explain)) {
          panel.push(explain);
          i = next;
          // A list or table sometimes belongs to that explanation
          // (e.g. Onion's numbered ring breakdown).
          let after = i + 1;
          while (blank(kids[after])) after += 1;
          const trailing = kids[after];
          if (trailing && (isElement(trailing, 'ul') || isElement(trailing, 'ol'))) {
            panel.push(trailing);
            i = after;
          }
        }

        if (panel.length > 0) {
          frame.push({
            type: 'element',
            tagName: 'div',
            properties: { className: ['diagram__explain'] },
            children: panel,
          });
        }

        out.push({
          type: 'element',
          tagName: 'div',
          properties: { className: ['diagram'] },
          children: frame,
        });
      }

      parent.children = out;
    };

    // Lessons nest their diagrams inside .lesson-section wrappers; the
    // standalone pages keep theirs at the top level.
    frameChildren(tree);
    visit(tree, 'element', (node: Element) => frameChildren(node));
  };
}

export default rehypeDiagramFrames;
