/**
 * Lesson progress, stored in localStorage.
 *
 * Shared by the lesson "Mark complete" button, the lesson hero's progress bar,
 * and the roadmap's 22-tick strip. Progress is per-browser and never leaves
 * the device; there is no account system.
 */
export const PROGRESS_KEY = 'aa:completed:v1';
export const PROGRESS_EVENT = 'aa:progress';
export const TOTAL_LESSONS = 22;

export function readProgress(): Set<string> {
  if (typeof localStorage === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((s): s is string => typeof s === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function writeProgress(set: Set<string>): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...set]));
  } catch {
    /* storage unavailable (private mode / quota) — progress just won't persist */
  }
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: { completed: [...set] } }));
}

export function toggleLesson(slug: string): Set<string> {
  const set = readProgress();
  if (set.has(slug)) set.delete(slug);
  else set.add(slug);
  writeProgress(set);
  return set;
}
