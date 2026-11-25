import type { GameState } from '../engine/state';
import type { TribulationReport } from '../engine/systems/tribulation';

/**
 * A tribulation whose scene was still playing when the page closed.
 *
 * The engine settles a storm the moment it is met and saves at once (game.ts), so a reload in the
 * middle of the scene used to drop the player into the new realm (or the injury) with no storm
 * and no verdict. The report lives only in memory; this keeps a copy of it beside the save, in this
 * browser, until Continue is pressed, so the scene can be shown again from the start. Nothing is
 * resolved twice: it is the same report, replayed. It belongs to one life in one save (`lifeKey`),
 * and anything that does not match is thrown away.
 */
export const PENDING_KEY = 'ascendant-dao:tribulation-pending';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Which life, and which attempt in it: a report is shown again only to the save that made it. */
export function lifeKey(s: GameState): string {
  return `${s.createdAt}:${s.player.name}:${s.stats.breakthroughAttempts ?? 0}`;
}

function store(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function rememberTribulation(key: string, report: TribulationReport, at: Store | null = store()): void {
  try {
    at?.setItem(PENDING_KEY, JSON.stringify({ key, report }));
  } catch {
    // Private windows and full storage: the scene still plays, it just will not survive a reload.
  }
}

export function forgetTribulation(at: Store | null = store()): void {
  try {
    at?.removeItem(PENDING_KEY);
  } catch {
    /* as above */
  }
}

/** The report left waiting for this life, or null. */
export function pendingTribulation(key: string, at: Store | null = store()): TribulationReport | null {
  try {
    const raw = at?.getItem(PENDING_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { key?: string; report?: TribulationReport };
    // Another save's (or an older attempt's) is left alone: it is replaced by the next storm.
    if (saved.key === key && saved.report && Array.isArray(saved.report.bolts)) return saved.report;
  } catch {
    /* unreadable: treat as none */
  }
  return null;
}
