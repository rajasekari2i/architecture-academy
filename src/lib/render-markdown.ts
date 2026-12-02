/**
 * Render a markdown fragment through the site's own pipeline.
 *
 * Content collections render whole entries; this renders a slice of one. It
 * exists for the roadmap flowchart: content/02-roadmap.md holds the diagram,
 * but roadmap.astro builds that page from structured data parsed out of the
 * same file (see lib/roadmap.ts) rather than rendering the body, so the fence
 * would otherwise never reach a page.
 *
 * The processor is built once and reused — each construction otherwise spins
 * up its own headless Chromium for Mermaid.
 */
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { rehypePlugins, syntaxHighlight } from './markdown-pipeline.ts';

type Renderer = ReturnType<typeof createMarkdownProcessor>;

let processor: Renderer | null = null;

export async function renderMarkdownSnippet(markdown: string): Promise<string> {
  const pending: Renderer = (processor ??= createMarkdownProcessor({
    gfm: true,
    syntaxHighlight,
    rehypePlugins,
  }));
  const { code } = await (await pending).render(markdown);
  return code;
}
