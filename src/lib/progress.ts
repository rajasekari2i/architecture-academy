/**
 * Lesson progress, stored in localStorage.
 *
 * Shared by the lesson "Mark complete" button, the lesson hero's progress bar,
 * and the roadmap's tick strip. Progress is per-browser and never leaves
 * the device; there is no account system.
 *
 * Progress is a set of **slugs**, never positions. That is what makes
 * inserting a lesson mid-course safe: Tomato became lesson 8 and pushed
 * Vertical Slice to 9, but a learner who had finished Vertical Slice still has
 * `"vertical-slice"` in their set and still sees it ticked.
 */
export const PROGRESS_KEY = 'aa:completed:v1';
export const PROGRESS_EVENT = 'aa:progress';

/**
 * The 22 lesson slugs in the order they carried **before** Tomato was inserted
 * at position 8.
 *
 * Only `normalise()` uses this, and only to repair a stored entry that is a
 * number rather than a slug. No shipped version of the site ever wrote that
 * format — `aa:completed:v1` has held slugs since the first commit — so this
 * is a safety net, not a format in use. It matters because a stored `8` would
 * have meant Vertical Slice, not Tomato: reading it against today's order
 * would silently hand the learner the wrong lesson.
 *
 * This list is frozen history and cannot be derived from the content
 * collection, which now holds 23 lessons in a different order. Never re-sort
 * it, and never add to it.
 */
const LEGACY_ORDER = [
  'monolithic', 'client-server', 'layered', 'mvc-mvp-mvvm',
  'hexagonal', 'onion', 'clean', 'vertical-slice',
  'domain-driven-design', 'modular-monolith', 'microkernel',
  'soa', 'microservices', 'micro-frontends', 'serverless', 'broker',
  'event-driven', 'cqrs', 'event-sourcing', 'pipe-and-filter',
  'space-based', 'peer-to-peer',
] as const;

/**
 * Coerce whatever is in storage into a list of slugs, reporting whether
 * anything had to change so the caller can write the repaired value back once.
 */
function normalise(entries: unknown[]): { slugs: string[]; changed: boolean } {
  const out: string[] = [];
  let changed = false;

  for (const entry of entries) {
    // The normal case: already a slug.
    if (typeof entry === 'string' && !/^\d+$/.test(entry)) {
      out.push(entry);
      continue;
    }

    // A 1-based order number, or the same number stored as a string.
    const n = typeof entry === 'number' ? entry : Number(entry);
    changed = true;
    if (!Number.isInteger(n) || n < 1 || n > LEGACY_ORDER.length) continue;
    out.push(LEGACY_ORDER[n - 1]!);
  }

  const slugs = [...new Set(out)];
  return { slugs, changed: changed || slugs.length !== entries.length };
}

export function readProgress(): Set<string> {
  if (typeof localStorage === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();

    const { slugs, changed } = normalise(parsed);
    if (changed) {
      // Write the repaired value back once, so the migration runs at most once
      // per browser. Deliberately not via writeProgress(): that dispatches
      // PROGRESS_EVENT, whose listener calls readProgress() straight back.
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(slugs));
      } catch {
        /* storage unavailable — the repair just runs again next load */
      }
    }
    return new Set(slugs);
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
