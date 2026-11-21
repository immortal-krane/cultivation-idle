import type { LogKind } from '../engine/state';
import type { LogFilter } from '../platform/settings';

/** The Chronicle's filters (the roadmap's chronicle filters), and which entries each one keeps. */
export const CHRONICLE_FILTERS: { id: LogFilter; label: string; kinds: LogKind[] | null }[] = [
  { id: 'all', label: 'All', kinds: null },
  { id: 'loot', label: 'Finds', kinds: ['loot', 'craft'] },
  { id: 'progress', label: 'Progress', kinds: ['success', 'realm'] },
  { id: 'warnings', label: 'Warnings', kinds: ['warning', 'danger'] },
];

/** `crafts`: whether fine crafts (Perfection, Beyond Peak) are shown at all (settings, chronicleCrafts). */
export function logShown(filter: LogFilter, kind: LogKind, crafts = true): boolean {
  if (kind === 'craft' && !crafts) return false;
  const kinds = CHRONICLE_FILTERS.find((f) => f.id === filter)?.kinds;
  return !kinds || kinds.includes(kind);
}
