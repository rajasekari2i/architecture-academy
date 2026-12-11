import { getEntry } from 'astro:content';
import { smartQuotes } from './typography';
import { renderMarkdownSnippet } from './render-markdown.ts';

/**
 * The roadmap page needs each level's "Why here" and "Ready to move on when"
 * text as structured data (the design renders them in separate slots), but
 * that text lives as prose in content/02-roadmap.md.
 *
 * Rather than duplicate it into src/data/, we parse it out of the markdown so
 * content/ stays the single source of truth. The shape being parsed is:
 *
 *     ## Level 1 — Foundations
 *     **Monolithic, Client-Server, ...**
 *     Why first: these are the shapes most software already has. ...
 *     **Ready to move on when:** you can draw a typical web app ...
 *
 * Level 6 has no "Ready to move on when" line, so that field is optional.
 */

export interface RoadmapLevel {
  level: number;
  /**
   * The anchor the markdown heading would have produced
   * ("## Level 1 — Foundations" -> "level-1--foundations").
   * The roadmap page is built bespoke rather than rendered from the markdown,
   * so it has to reproduce these ids or deep links from search break.
   */
  anchor: string;
  /** Heading title, e.g. "Protecting the business core". */
  title: string;
  /** The "Why first/next/last: …" sentence, without its lead-in. */
  why: string;
  /** The "Ready to move on when: …" sentence, or null (level 6). */
  ready: string | null;
}

/** Anchor for the markdown's closing "## Finish — The Decision Guide". */
export const FINISH_ANCHOR = 'finish--the-decision-guide';

export interface RoadmapIntro {
  /** The sentence under the H1, before the mermaid diagram. */
  lede: string;
  /** The closing "Finish — The Decision Guide" paragraph. */
  finish: string;
}

/**
 * The whole-path flowchart from content/02-roadmap.md, rendered to framed
 * inline SVG through the site's own markdown pipeline.
 *
 * This page is built from structured data rather than from `<Content />`, so
 * without this the fence in that file would never reach a page — it was
 * authored and silently dropped for the first version of this site.
 */
export async function getRoadmapDiagram(): Promise<string> {
  const entry = await getEntry('pages', 'roadmap');
  // The fence plus its **Explanation:** paragraph — rehype-diagram-frames
  // absorbs that paragraph into the diagram frame, which is how every other
  // diagram on the site is presented.
  const fence = (entry?.body ?? '').match(/^```mermaid\n[\s\S]+?\n```\n\n\*\*Explanation:\*\*[\s\S]+?(?=\n\n)/m);
  if (!fence) {
    throw new Error(
      'content/02-roadmap.md must contain a ```mermaid fence followed by a blank line ' +
        'and an **Explanation:** paragraph — the roadmap overview renders from it.',
    );
  }
  return renderMarkdownSnippet(fence[0]);
}

/** Mirrors github-slugger, which is what the markdown pipeline uses. */
function headingSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s/g, '-');
}

function stripMarkdown(s: string): string {
  // Raw markdown bypasses SmartyPants, so quotes are straight here while the
  // same prose rendered elsewhere is curly. Match the rest of the site.
  return smartQuotes(
    s
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .trim(),
  );
}

export async function getRoadmap(): Promise<{
  levels: RoadmapLevel[];
  intro: RoadmapIntro;
}> {
  const entry = await getEntry('pages', 'roadmap');
  const body = entry?.body ?? '';

  const levels: RoadmapLevel[] = [];
  const levelRe = /^## Level (\d+) — (.+)$/gm;
  const matches = [...body.matchAll(levelRe)];

  for (let i = 0; i < matches.length; i += 1) {
    const m = matches[i]!;
    const start = m.index! + m[0].length;
    const end = i + 1 < matches.length ? matches[i + 1]!.index! : body.length;
    const block = body.slice(start, end);

    // `here` matters: Level 6 uses "Why here:" and was silently dropped —
    // the regex matched only first|next|last, so that level rendered with no
    // explanation paragraph at all.
    const whyMatch = block.match(/^Why (?:first|next|last|here):\s*(.+)$/m);
    const readyMatch = block.match(/^\*\*Ready to move on when:?\*\*:?\s*(.+)$/m);

    levels.push({
      level: Number(m[1]),
      anchor: headingSlug(`Level ${m[1]} — ${m[2]!.trim()}`),
      title: m[2]!.trim(),
      why: whyMatch ? stripMarkdown(whyMatch[1]!) : '',
      ready: readyMatch ? stripMarkdown(readyMatch[1]!) : null,
    });
  }

  // Lede: the paragraph between the H1 and the mermaid fence.
  const ledeMatch = body.match(/^# .+?\n\n([\s\S]+?)\n\n```mermaid/m);
  // Finish: the paragraph under "## Finish — The Decision Guide".
  const finishMatch = body.match(/^## Finish — .+?\n([\s\S]+?)(?:\n##|\s*$)/m);

  return {
    levels,
    intro: {
      lede: ledeMatch ? stripMarkdown(ledeMatch[1]!) : '',
      finish: finishMatch ? stripMarkdown(finishMatch[1]!) : '',
    },
  };
}
