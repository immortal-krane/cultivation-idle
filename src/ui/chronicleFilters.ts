import type { LogKind } from '../engine/state';
import type { LogFilter } from '../platform/settings';

/** The Chronicle's filters (the roadmap's chronicle filters), and which entries each one keeps. */
export const CHRONICLE_FILTERS: { id: LogFilter; label: string; kinds: LogKind[] | null }[] = [
  { id: 'all', label: 'All', kinds: null },
  { id: 'loot', label: 'Finds', kinds: ['loot', 'craft', 'find'] },
  { id: 'progress', label: 'Progress', kinds: ['success', 'realm'] },
  { id: 'warnings', label: 'Warnings', kinds: ['warning', 'danger'] },
];

/**
 * `crafts`: whether fine crafts (Perfection, Beyond Peak) are shown at all (settings, chronicleCrafts).
 * `finds`: the same for rare finds that keep coming, from gathering, puppets and rare drops (chronicleFinds).
 */
export function logShown(filter: LogFilter, kind: LogKind, crafts = true, finds = true): boolean {
  if (kind === 'craft' && !crafts) return false;
  if (kind === 'find' && !finds) return false;
  const kinds = CHRONICLE_FILTERS.find((f) => f.id === filter)?.kinds;
  return !kinds || kinds.includes(kind);
}

/**
 * Routine results (roadmap stage 52, release 4): a queue job done, a fine craft or a repeating rare
 * find, which come often and ask nothing of you. Decisions, one-off finds, warnings and realm
 * changes are never routine.
 */
export function isRoutine(e: { kind: LogKind; text: string }): boolean {
  return e.kind === 'craft' || e.kind === 'find' || (e.kind === 'success' && /^Queue: /.test(e.text));
}

/** One row of the Chronicle: a single line, or routine lines from within a minute gathered into one. */
export type ChronicleRow<E> = { one: E } | { many: E[] };

/**
 * Gather routine lines that come within a minute of each other into one row, newest first, so a run
 * of crafts reads as one line you can open. Every line is still there inside it.
 */
export function gatherRoutine<E extends { kind: LogKind; text: string; time: number }>(entries: E[]): ChronicleRow<E>[] {
  const rows: ChronicleRow<E>[] = [];
  for (const e of entries) {
    const last = rows[rows.length - 1];
    if (isRoutine(e) && last && 'many' in last && Math.abs(last.many[0].time - e.time) <= 60_000) last.many.push(e);
    else if (isRoutine(e) && last && 'one' in last && isRoutine(last.one) && Math.abs(last.one.time - e.time) <= 60_000) rows[rows.length - 1] = { many: [last.one, e] };
    else rows.push({ one: e });
  }
  return rows;
}

/**
 * What a gathered row is called: "12 rare finds" when it holds nothing else, "5 routine results"
 * otherwise, then its newest line. The same find many times over says so once, with a count.
 */
export function gatheredSummary(many: { kind: LogKind; text: string }[]): string {
  const finds = many.every((e) => e.kind === 'find');
  const newest = many[0].text.replace(/^Queue: /, '');
  const same = many.filter((e) => e.text === many[0].text).length;
  const head = `${many.length} ${finds ? 'rare finds' : 'routine results'}`;
  return same > 1 && same < many.length ? `${head} · ${newest} (×${same})` : `${head} · ${newest}`;
}
