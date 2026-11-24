import type { IdleActivity } from '../engine/state';
import { IDLE_ACTIVITIES } from '../engine/systems/activityQueue';

/** What you do when the queue runs out, in words: the chosen default activity, or the meditation it falls back to. */
export function queueEndingText(chosen: IdleActivity | undefined, blocked: string | null): string {
  const want = chosen ?? 'meditate';
  if (want === 'meditate') return 'With none left you return to meditation.';
  const name = (IDLE_ACTIVITIES.find((a) => a.id === want)?.name ?? 'your default activity').toLowerCase();
  if (blocked) return `With none left you would do your default activity, ${name}, but it cannot be done now (${blocked.replace(/\.$/, '')}), so you meditate instead.`;
  return `With none left you do your default activity: ${name}. If it cannot be done then, you meditate instead.`;
}

/** The index of the job a drag started on, or -1 when it is gone (done, or taken out) and the drop must do nothing. */
export function dragSourceIndex<T>(queue: readonly T[], source: T | null): number {
  return source === null ? -1 : queue.indexOf(source);
}

/** The move a drop makes: from the dragged job's place now, to the row dropped on; null when nothing should move. */
export function dropMove<T>(queue: readonly T[], source: T | null, target: T): { from: number; to: number } | null {
  const from = dragSourceIndex(queue, source);
  const to = queue.indexOf(target);
  return from < 0 || to < 0 || from === to ? null : { from, to };
}

/** The hours shown when a timed job's editor opens: exact, not rounded to a tenth. */
export function editorHours(sec: number): number {
  return Math.round((sec / 3600) * 1e6) / 1e6;
}
