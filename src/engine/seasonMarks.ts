// Ranked Ascent's challenges (players' asks, 2026-12-05): marks beside a season cultivator's name.
//
// Firsts: the first in the season to reach each realm from Foundation Establishment on, and the first to
// slay each boss. Season deeds: a short fixed list anyone can earn. Both are read from the server's own
// replay of the season, after each accepted segment (supabase/functions/ranked-ascent), so a mark is
// only ever what was played. They sit beside the name; the board's order does not change.

import { MONSTERS } from '../data/combat';
import { REALMS } from '../data/realms';
import type { GameState } from './state';
import { killsOf } from './systems/wilds';

const HOUR = 3_600_000;
/** Firsts start at Foundation Establishment: everyone reaches Qi Refining in minutes. */
export const FIRST_REALM = 2;

export interface SeasonDeed {
  id: string;
  name: string;
  /** How to earn it, in a line. */
  how: string;
  done: (s: GameState) => boolean;
}

const stat = (s: GameState, k: string) => s.stats[k] ?? 0;

export const SEASON_DEEDS: SeasonDeed[] = [
  { id: 'deathsDoor', name: "Back from Death's Door", how: 'Win a fight at death’s door.', done: (s) => stat(s, 'deathsDoorWins') >= 1 },
  { id: 'above', name: 'Above Your Station', how: 'Slay a foe of a higher realm than yours.', done: (s) => stat(s, 'killsAboveRealm') >= 1 },
  {
    id: 'wolfKing',
    name: 'Young Wolf Slayer',
    how: `Slay the ${MONSTERS.moonshadowWolfKing.name} before ${REALMS[2].name}.`,
    done: (s) => s.player.realm < 2 && killsOf(s, 'moonshadowWolfKing') >= 1,
  },
  {
    id: 'crocKing',
    name: 'Blackwater Runs Red',
    how: `Slay the ${MONSTERS.blackwaterCrocKing.name} before ${REALMS[3].name}.`,
    done: (s) => s.player.realm < 3 && killsOf(s, 'blackwaterCrocKing') >= 1,
  },
  {
    id: 'cleanClimb',
    name: 'Never Stumbled',
    how: `Reach ${REALMS[3].name} without a failed breakthrough.`,
    done: (s) => s.player.realm >= 3 && stat(s, 'breakthroughFailures') === 0,
  },
  {
    id: 'swiftCore',
    name: 'Swift Core',
    how: `Reach ${REALMS[3].name} within three days of your birth.`,
    done: (s) => s.player.realm >= 3 && s.lastUpdate - s.createdAt <= 72 * HOUR,
  },
  { id: 'thousand', name: 'A Thousand Fallen', how: 'Slay a thousand foes.', done: (s) => stat(s, 'kills') >= 1000 },
  { id: 'secretRealm', name: 'Into the Secret Realm', how: 'Clear a secret realm.', done: (s) => stat(s, 'secretRealmClears') >= 1 },
  { id: 'storm', name: 'Stood the Storm', how: 'Survive a heavenly tribulation.', done: (s) => stat(s, 'tribulationsSurvived') >= 1 },
];

/** Bosses that can be firsts: every realm's lord (a vault's guardian is no lord). */
export const SEASON_BOSSES: string[] = Object.values(MONSTERS)
  .filter((m) => m.boss && !m.guardian)
  .map((m) => m.id);

/** The firsts a season cultivator could claim now, and the deeds it has done: keys `realm:<n>` and `boss:<id>`, deed ids. */
export function seasonMarks(s: GameState): { firsts: string[]; deeds: string[] } {
  const firsts: string[] = [];
  for (let r = FIRST_REALM; r <= s.player.realm; r++) firsts.push(`realm:${r}`);
  for (const id of SEASON_BOSSES) if (killsOf(s, id) >= 1) firsts.push(`boss:${id}`);
  return { firsts, deeds: SEASON_DEEDS.filter((d) => d.done(s)).map((d) => d.id) };
}

/** A first's words for the board: "First to Core Formation", "First to slay the Frost Wyrm". */
export function firstWords(key: string): string {
  const [kind, id] = key.split(':');
  if (kind === 'realm') return `First to ${REALMS[Number(id)]?.name ?? `realm ${id}`}`;
  return `First to slay ${MONSTERS[id]?.name ?? id}`;
}
