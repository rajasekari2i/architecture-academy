/**
 * Mermaid fences -> inline SVG, read from a committed cache.
 *
 * This replaces `rehype-mermaid` in the build. The reason is deployment:
 * rendering Mermaid needs a real Chromium, and Vercel's build image is Amazon
 * Linux, where `playwright install --with-deps` cannot run (no apt-get) and a
 * plain `playwright install chromium` downloads a browser that will not launch
 * because libnss3/libnspr4/libgbm are absent. The build died at `getBrowser`.
 *
 * A diagram is a pure function of its fence text, so it does not need to be
 * re-rendered on every deploy. `npm run diagrams` renders them once, locally,
 * into `diagrams/` — which is committed — and every later build just reads
 * that directory. Vercel never launches a browser, and a cold build drops from
 * ~16s to ~2s.
 *
 * The cache is keyed by a hash of the fence text, so it cannot go subtly
 * stale: edit a diagram without re-running `npm run diagrams` and the build
 * fails with the command to run, rather than quietly shipping the old picture.
 *
 * `DIAGRAMS_WRITE=1` flips it into write mode — a cache miss renders and
 * stores instead of throwing. That is the only mode that launches a browser.
 *
 * mermaid-isomorphic is imported statically rather than lazily: a dynamic
 * import inside a rehype transform is resolved by Vite's module runner, which
 * is already closed by the time the transform runs ("Vite module runner has
 * been closed"). Importing it costs nothing at build time — loading the module
 * is not launching a browser, and that is exactly what the previous pipeline
 * did on Vercel before it failed at `getBrowser`.
 */
import { createHash } from 'node:crypto';
import { createMermaidRenderer } from 'mermaid-isomorphic';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Element, Root } from 'hast';
import { fromHtmlIsomorphic } from 'hast-util-from-html-isomorphic';
import { toString } from 'hast-util-to-string';
import { visitParents } from 'unist-util-visit-parents';

export interface MermaidCacheOptions {
  /** Directory holding the rendered SVGs. Committed to the repo. */
  cacheDir: string;
  /** Passed to mermaid-isomorphic in write mode. */
  mermaidConfig: unknown;
  /** file:// URL of the diagram font CSS, for write mode. */
  css: URL;
}

const WRITE = process.env.DIAGRAMS_WRITE === '1';

/**
 * Bump when a change would alter rendered output without altering any fence —
 * a new Mermaid version, different theme variables, a different font. The hash
 * then changes for every diagram and `npm run diagrams` re-renders the lot.
 */
const RENDER_VERSION = '1';

function keyFor(diagram: string): string {
  return createHash('sha256').update(`${RENDER_VERSION}\n${diagram}`).digest('hex').slice(0, 16);
}

/**
 * Mermaid builds element ids as `${prefix}-${index}`, and each SVG carries its
 * own <style> scoped to that id — 133 references in a typical one. Indexing per
 * render batch would make two diagrams on the same page collide, so the prefix
 * is derived from the content hash: unique per diagram, and stable no matter
 * where the diagram appears or in what order it was rendered.
 */
function prefixFor(key: string): string {
  return `d${key}`;
}

export default function rehypeMermaidCached(options: MermaidCacheOptions) {
  const { cacheDir, mermaidConfig, css } = options;

  return async function transform(tree: Root): Promise<void> {
    const found: { diagram: string; parent: Element | Root; index: number }[] = [];

    visitParents(tree, 'element', (node, ancestors) => {
      if (node.tagName !== 'code') return;
      const className = node.properties?.className;
      const classes = Array.isArray(className) ? className.map(String) : [];
      if (!classes.includes('language-mermaid')) return;

      // The fence renders as <pre><code>; replace the <pre> so no empty shell
      // is left behind. Mirrors how rehype-mermaid picks its target.
      const parent = ancestors.at(-1) as Element | undefined;
      const target = parent?.type === 'element' && parent.tagName === 'pre' ? parent : node;
      const holder = (parent?.type === 'element' && parent.tagName === 'pre'
        ? ancestors.at(-2)
        : parent) as Element | Root | undefined;
      if (!holder) return;

      found.push({
        diagram: toString(node),
        parent: holder,
        index: holder.children.indexOf(target as never),
      });
    });

    if (!found.length) return;
    if (WRITE) mkdirSync(cacheDir, { recursive: true });

    // One browser for the whole run, not one per cache miss. mermaid-isomorphic
    // launches lazily, so creating the renderer here costs nothing when every
    // diagram is already cached — which is every build except `npm run diagrams`.
    const render = createMermaidRenderer({ launchOptions: { args: ['--no-sandbox'] } });

    for (const { diagram, parent, index } of found) {
      const key = keyFor(diagram);
      const file = join(cacheDir, `${key}.svg`);

      if (!existsSync(file)) {
        if (!WRITE) {
          const first = diagram.split('\n').find((l) => l.trim())?.trim() ?? '';
          throw new Error(
            `No cached diagram for "${first}" (${key}.svg).\n` +
              `Diagrams are rendered ahead of time and committed, so builds need no browser.\n` +
              `Run "npm run diagrams" locally and commit the diagrams/ directory.`,
          );
        }
        const [result] = await render([diagram], {
          mermaidConfig: mermaidConfig as never,
          css,
          prefix: prefixFor(key),
        });
        if (!result || result.status === 'rejected') {
          throw new Error(`Mermaid failed to render a diagram:\n${diagram}\n\n${String((result as PromiseRejectedResult)?.reason)}`);
        }
        writeFileSync(file, result.value.svg, 'utf8');
      }

      const svg = readFileSync(file, 'utf8');
      const element = fromHtmlIsomorphic(svg, { fragment: true }).children[0];
      if (element && index >= 0) parent.children[index] = element as never;
    }
  };
}
