// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
// The plugin list and Shiki settings live in one module so that the one-off
// renderer in src/lib/render-markdown.ts cannot drift from this config.
import { rehypePlugins, syntaxHighlight } from './src/lib/markdown-pipeline.ts';

export default defineConfig({
  // Deployed on Vercel. `site` makes og:image absolute (the OG spec wants a
  // full URL) and is what a sitemap or canonical tags would be built from.
  // Preview deployments still serve from their own generated URLs; only the
  // production domain belongs here. No `base` — this is a root domain, and
  // every link in the site is root-relative.
  site: 'https://architecture-academy.vercel.app',
  markdown: {
    syntaxHighlight,
    // The unified processor, so rehype plugins can run. (Astro 7's default
    // processor does not take them.)
    processor: unified({ gfm: true, rehypePlugins }),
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
