/**
 * The markdown pipeline, in one place.
 *
 * `astro.config.mjs` uses this for every `.md` file in the two collections,
 * and `renderMarkdownSnippet()` in lib/render-markdown.ts uses it to render a
 * fragment that is not a whole page — currently just the roadmap flowchart,
 * which lives in content/02-roadmap.md but is placed on a page that is
 * otherwise built from structured data.
 *
 * Both paths MUST share this config. A diagram rendered through a second,
 * slightly different pipeline would be themed or framed differently from the
 * other 50, and the difference would only show up by eye.
 */
import type { RehypePlugins, SyntaxHighlightConfig } from '@astrojs/markdown-remark';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import rehypeMermaidCached from '../plugins/rehype-mermaid-cached.ts';
import rehypeInlineSvg from '../plugins/rehype-inline-svg.ts';
import rehypeLessonSections from '../plugins/rehype-lesson-sections.ts';
import rehypeDiagramFrames from '../plugins/rehype-diagram-frames.ts';
import rehypeFitCallouts from '../plugins/rehype-fit-callouts.ts';
import rehypeTableScroll from '../plugins/rehype-table-scroll.ts';
import { mermaidConfig } from './mermaid-theme.ts';

/**
 * Shiki must NOT highlight ```mermaid fences — rehype-mermaid needs to see
 * them as plain <code class="language-mermaid">, and Shiki runs first.
 */
export const syntaxHighlight: SyntaxHighlightConfig = {
  type: 'shiki',
  excludeLangs: ['mermaid', 'math'],
};

/**
 * mermaid-isomorphic passes this to Playwright's `addStyleTag({ url })`, so it
 * has to be a URL, not a path. Resolve it from the project root rather than
 * `import.meta.url`: this module is loaded both by astro.config.mjs and through
 * Astro's own module graph, and in the second case `import.meta.url` is not a
 * usable file URL. Assert it exists — a silently missing font file does not
 * fail the build, it just renders every diagram with clipped labels.
 */
const DIAGRAM_FONT_CSS = resolve(process.cwd(), 'src/styles/diagram-font.build.css');
if (!existsSync(DIAGRAM_FONT_CSS)) {
  throw new Error(`Diagram font CSS missing at ${DIAGRAM_FONT_CSS} — Mermaid labels would be clipped.`);
}

export const rehypePlugins: RehypePlugins = [
  // ```mermaid fences become inline SVG read from the committed diagrams/
  // cache, so no build anywhere needs a browser. `npm run diagrams` is the one
  // command that renders them (see src/plugins/rehype-mermaid-cached.ts).
  [
    rehypeMermaidCached,
    {
      cacheDir: resolve(process.cwd(), 'diagrams'),
      mermaidConfig,
      // The same font file the page will use, so Mermaid measures label boxes
      // with the metrics they are finally rendered at. Without this, labels
      // are clipped ("ADAPTER" -> "ADAPTEF").
      css: pathToFileURL(DIAGRAM_FONT_CSS),
    },
  ],
  // Hand-authored inline SVG becomes real elements before the framing plugin
  // runs, so it is framed exactly like a Mermaid diagram.
  rehypeInlineSvg,
  // ORDER MATTERS. Mermaid first (so the SVG exists), then sections (which
  // create the .lesson-section wrappers the next two look for), then the
  // decorators.
  rehypeLessonSections,
  rehypeDiagramFrames,
  rehypeFitCallouts,
  rehypeTableScroll,
];
