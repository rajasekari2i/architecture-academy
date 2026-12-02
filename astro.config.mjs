// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeMermaid from 'rehype-mermaid';
import rehypeInlineSvg from './src/plugins/rehype-inline-svg.ts';
import rehypeLessonSections from './src/plugins/rehype-lesson-sections.ts';
import rehypeDiagramFrames from './src/plugins/rehype-diagram-frames.ts';
import rehypeFitCallouts from './src/plugins/rehype-fit-callouts.ts';
import rehypeTableScroll from './src/plugins/rehype-table-scroll.ts';
import { mermaidConfig } from './src/lib/mermaid-theme.ts';

// TODO(deploy): when a hosting target is chosen, set `site` (absolute URL) and,
// for a GitHub Pages project site, `base: '/architecture-academy'`. Everything
// below uses root-relative links, so those two lines are the only change needed.

export default defineConfig({
  markdown: {
    // Shiki must NOT highlight ```mermaid fences — rehype-mermaid needs to see
    // them as plain <code class="language-mermaid">, and Shiki runs first.
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid', 'math'],
    },
    // The unified processor, so rehype plugins can run. (Astro 7's default
    // processor does not take them.)
    processor: unified({
      gfm: true,
      rehypePlugins: [
        // ```mermaid fences are rendered to inline SVG at BUILD time (headless
        // Chromium via Playwright), so pages ship no diagram JavaScript and the
        // diagrams are present for search engines and no-JS readers.
        [
          rehypeMermaid,
          {
            strategy: 'inline-svg',
            mermaidConfig,
            // Load the same font file the page will use, so Mermaid measures
            // label boxes with the metrics they are finally rendered at.
            // Without this, labels are clipped ("ADAPTER" -> "ADAPTEF").
            css: fileURLToPath(new URL('./src/styles/diagram-font.build.css', import.meta.url)),
            launchOptions: { args: ['--no-sandbox'] },
          },
        ],
        // Hand-authored inline SVG becomes real elements before the framing
        // plugin runs, so it is framed exactly like a Mermaid diagram.
        rehypeInlineSvg,
        // ORDER MATTERS. Mermaid first (so the SVG exists), then sections
        // (which create the .lesson-section wrappers the next two look for),
        // then the decorators.
        rehypeLessonSections,
        rehypeDiagramFrames,
        rehypeFitCallouts,
        rehypeTableScroll,
      ],
    }),
  },
  // Fonts are downloaded and self-hosted at build time. Nothing is requested
  // from a CDN at runtime, which is why there is no <link> to fonts.googleapis.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Geist',
      cssVariable: '--font-sans',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Inter', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Geist Mono',
      cssVariable: '--font-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      // Terminal generic must be monospace, not Astro's default sans-serif.
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'monospace'],
    },
    {
      provider: fontProviders.google(),
      name: 'Instrument Serif',
      cssVariable: '--font-serif',
      weights: [400],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      // Terminal generic must be serif, not Astro's default sans-serif.
      fallbacks: ['Georgia', 'serif'],
    },
  ],
});
