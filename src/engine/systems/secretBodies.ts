import { FALLEN_KARMA, SECRET_BODIES, SECRET_BODY_BY_ID, type SecretBodyDef } from '../../data/secretBodies';
import { REALMS } from '../../data/realms';
import type { GameContext, GameState } from '../state';

// Secret bodies (roadmap stage 54, Release 2): each earned once by a deed counted across every life
// (the counts in `state.stats` outlive a life), then open to every new life at birth.

const NASCENT_SOUL = REALMS.findIndex((r) => r.id === 'nascentSoul');
/** The Upright Jade Body asks this much karma while its invasions are repelled. */
export const UPRIGHT_KARMA = 80;

const stat = (state: GameState, key: string) => state.stats[key] ?? 0;

/** Crafts of the finest grade, every craft together. */
function finestCrafts(state: GameState): number {
  let n = 0;
  for (const [k, v] of Object.entries(state.stats)) if (k.startsWith('quality_') && k.endsWith('_4')) n += v;
  return n;
}

/** How far along each deed is: what you have, what it asks, and anything else it still needs. */
export function deedProgress(state: GameState, id: string): { have: number; need: number; also: string | null } {
  switch (id) {
    case 'hundredBattleBody':
      return { have: stat(state, 'kills'), need: 20_000, also: null };
    case 'thunderTemperedBody':
      return { have: stat(state, 'boltsSurvived'), need: 300, also: null };
    case 'artisansHands':
      return { have: finestCrafts(state), need: 100, also: null };
    case 'wheelWornSoul': {
      const reached = Math.max(state.legacy.highestRealm, state.player.realm) >= NASCENT_SOUL;
      // Rebirths are the lives you have stepped off the wheel from (legacy.lives), not the `rebirths` stat, which only counts a rebirth art turning a blow aside.
      return { have: state.legacy.lives, need: 3, also: reached ? null : 'a life that reaches Nascent Soul' };
    }
    case 'championsFrame':
      return { have: stat(state, 'tournamentsWon') + stat(state, 'openTournamentsWon'), need: 10, also: null };
    case 'heavenDefyingBones':
      return { have: stat(state, 'heavenHuntersBeaten'), need: 5, also: null };
    case 'uprightJadeBody':
      return { have: stat(state, 'invasionsRepelled'), need: 20, also: state.player.karma >= UPRIGHT_KARMA ? null : `karma of ${UPRIGHT_KARMA} or more (yours is ${Math.round(state.player.karma)})` };
    case 'wayfarersBody':
      return { have: stat(state, 'hiddenPlacesFound'), need: 12, also: null };
    default:
      return { have: 0, need: 1, also: null };
  }
}

export function earnedSecretBodies(state: GameState): string[] {
  return state.legacy.secretBodies ?? [];
}

export function deedDone(state: GameState, id: string): boolean {
  const d = deedProgress(state, id);
  return d.have >= d.need && !d.also;
}

/** Mark every deed newly done. Returns the bodies earned just now. */
export function noteSecretBodies(g: GameContext): SecretBodyDef[] {
  const s = g.state;
  const have = earnedSecretBodies(s);
  if (have.length >= SECRET_BODIES.length) return [];
  const fresh = SECRET_BODIES.filter((b) => !have.includes(b.id) && deedDone(s, b.id));
  if (!fresh.length) return [];
  s.legacy.secretBodies = [...have, ...fresh.map((b) => b.id)];
  for (const b of fresh) g.log(`🌟 A body nobody is born with is yours to be born with, from your next life on: the ${b.name}.`, 'realm');
  g.invalidate();
  return fresh;
}

/** The Upright Jade Body clouded by dark karma: it gives its fallen form until the karma is cleaned. */
export function isFallen(state: GameState): boolean {
  const def = SECRET_BODY_BY_ID[state.player.physique ?? ''];
  return !!def?.fallen && state.player.karma < FALLEN_KARMA;
}
