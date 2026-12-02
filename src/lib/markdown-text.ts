/**
 * Turns raw markdown into plain prose, and splits a document into its H2
 * sections, for the full-text search index.
 *
 * Mermaid fences are dropped: they are diagram source, so indexing them would
 * surface matches on node ids like `OP1` and `subgraph` that mean nothing to a
 * reader.
 */

export interface MarkdownSection {
  /** Heading text exactly as written ('' for anything before the first H2). */
  heading: string;
  /** The section's prose, markdown syntax removed, whitespace collapsed. */
  text: string;
}

export function markdownToText(md: string): string {
  return md
    // Diagram source, not prose.
    .replace(/```mermaid[\s\S]*?```/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    // Images before links, so alt text does not leak a stray "!".
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // Emphasis, inline code, heading markers, quotes, list bullets.
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    // Table pipes and separator rows.
    .replace(/^\s*\|[\s:|-]+\|\s*$/gm, ' ')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Splits a markdown body on its top-level `## ` headings. */
export function splitSections(body: string): MarkdownSection[] {
  const lines = body.split('\n');
  const out: MarkdownSection[] = [];
  let heading = '';
  let buf: string[] = [];
  let inFence = false;

  const flush = () => {
    const text = markdownToText(buf.join('\n'));
    if (text) out.push({ heading, text });
    buf = [];
  };

  for (const line of lines) {
    // A `## ` inside a fenced block is content, not a heading.
    if (/^\s*```/.test(line)) inFence = !inFence;

    const m = !inFence ? /^##\s+(.+)$/.exec(line) : null;
    if (m) {
      flush();
      heading = m[1]!.trim();
      continue;
    }
    buf.push(line);
  }
  flush();
  return out;
}
