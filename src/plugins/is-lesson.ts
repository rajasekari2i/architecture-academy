import type { VFile } from 'vfile';

/**
 * True only for the 22 files in content/architectures/.
 *
 * The lesson-shaped transforms (numbered sections, diagram frames, fit
 * callouts) are specific to the lesson template. Without this guard they also
 * rewrite content/01-introduction.md, 02-roadmap.md and 03-decision-guide.md,
 * which have their own page designs.
 */
export function isLesson(file: VFile): boolean {
  const path = (file.path ?? file.history[0] ?? '').replace(/\\/g, '/');
  return path.includes('/content/architectures/');
}
