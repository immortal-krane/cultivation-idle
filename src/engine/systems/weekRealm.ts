import type { GameState } from '../state';

// A sect or Calamity share is worth what the realm you held in the week you earned it is worth, never
// more than the realm you hold now (fair-play audit F8, docs/LOOPHOLE-AUDIT-2026-12-07.md). Valued at
// the realm when paid, a share held back while climbing paid more. The save keeps the highest realm
// reached each week the realm rose; a week with no entry was spent at the realm of the last week before
// it that has one.

/** The sect week of a moment, as the server writes it: ISO year and week in UTC, `2026-49`. */
export function sectWeekOf(ms: number): string {
  const d = new Date(ms);
  const day = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = day.getUTCDay() || 7;
  day.setUTCDate(day.getUTCDate() + 4 - dow);
  const year = day.getUTCFullYear();
  const week = Math.ceil(((day.getTime() - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return `${year}-${String(week).padStart(2, '0')}`;
}

/** Weeks kept: far more than a share can wait to be claimed (two weeks). */
export const WEEK_REALMS_KEPT = 12;
/** The key for the realm held before the first rise this save noted. */
const BEFORE = '0000-00';

/** Note a rise to `realm`, at `ms`. `from` is the realm left, kept as what came before the first note. */
export function noteWeekRealm(state: GameState, realm: number, from: number, ms: number): void {
  const o = state.online;
  const map = (o.weekRealm ??= { [BEFORE]: from });
  const week = sectWeekOf(ms);
  map[week] = Math.max(map[week] ?? 0, realm);
  const keys = Object.keys(map).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - WEEK_REALMS_KEPT))) delete map[k];
}

/** The realm a share earned in `week` is valued at. */
export function realmForWeek(state: GameState, week: string | null | undefined): number {
  const now = state.player.realm;
  const map = state.online.weekRealm;
  if (!week || !map) return now;
  const keys = Object.keys(map).sort();
  if (!keys.length) return now;
  let at = keys[0];
  for (const k of keys) if (k <= week) at = k;
  return Math.min(now, map[at]);
}
