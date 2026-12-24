// Pools (data/steamWorks.ts, PoolDef). How hot a pool somebody can bear goes by their body. With its herbs in it a pool is the day's
// one body lesson (knownGain.ts), and they are only taken when the lesson is had. A bath of the body road that they carry can be
// poured into any pool they can bear: that is the road's own (bodyRoad.ts). Without either it is a rest, once a day of the walk.
import { CUP_HEAL } from '../../../data/steamCrafts';
import type { PoolDef } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../state';
import { playerStats } from '../../stats';
import { RANKED } from '../blessing';
import { bathBlocker, needsBath, roadBlocker, takeBath } from '../bodyRoad';
import { payAnyGrade } from '../inventory';
import { noteStamp, lastStamp, walkDay } from '../known';
import { gainAt, hadLesson } from '../knownGain';
import { cannotPart, type Given } from '../knownGive';

export type Pool<A> = PoolDef<A>['pools'][number];
export type Heat = 'fine' | 'moment' | 'never';
const REST = 'pool.rest';
/** The hottest pool they can lie in: the second for anybody, and one more for each realm of the body, or for every two realms of qi. */
export const bears = (s: GameState): number => Math.min(5, 2 + Math.max(s.bodyRoad.realm, Math.floor(s.player.realm / 2)));
/** One degree too hot can be stood for a moment, which is no harm and no use. Any hotter and nobody lets them in. */
export const heatOf = <A>(s: GameState, pool: Pool<A>): Heat => (pool.heat <= bears(s) ? 'fine' : pool.heat === bears(s) + 1 ? 'moment' : 'never');

/** Why they cannot get in at all, or null. `may`: whether what the pool asks for holds. */
export function poolWhy<A>(s: GameState, pool: Pool<A>, may: boolean): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!may) return pool.shut || 'This one is not open to you.';
  if (s.combat) return 'Not in the middle of a fight.';
  return heatOf(s, pool) === 'never' ? 'The water would take the skin off you. Harden your body first.' : null;
}
const herbsOf = <A>(pool: Pool<A>): Given[] => (pool.herbs ?? []).map(([itemId, qty]) => ({ itemId, qty }));
/** Why the herbs are not put in now, or null. */
export function herbsWhy<A>(s: GameState, pool: Pool<A>, may: boolean): string | null {
  const why = poolWhy(s, pool, may);
  if (why) return why;
  if (!pool.herbs?.length) return 'Nothing is put into this one.';
  if (heatOf(s, pool) !== 'fine') return 'You would not stay in long enough for them.';
  if (hadLesson(s)) return 'Your body has had its lesson today. The herbs would be wasted.';
  const shut = roadBlocker(s);
  return shut ? `Your body would learn nothing from it now. ${shut}.` : cannotPart(s, herbsOf(pool));
}
/** Whether the bath that their body road waits for is in their ring, and can be had here. */
export const bathHere = <A>(s: GameState, pool: Pool<A>, may: boolean): boolean => !poolWhy(s, pool, may) && heatOf(s, pool) === 'fine' && needsBath(s) && !bathBlocker(s);

/** Get in, with nothing in it. What came of it: a rest, nothing more today, or only a moment. */
export function soak<A>(g: GameContext, pool: Pool<A>, may: boolean): 'rest' | 'again' | 'moment' | null {
  const s = g.state;
  if (poolWhy(s, pool, may)) return null;
  if (heatOf(s, pool) === 'moment') return 'moment';
  if (lastStamp(s, REST) >= walkDay(s) || !noteStamp(s, REST, walkDay(s))) return 'again';
  const { maxHp } = playerStats(s, g.mods());
  s.player.hp = Math.max(s.player.hp, Math.min(maxHp, s.player.hp + maxHp * CUP_HEAL));
  g.invalidate();
  return 'rest';
}
/** Put the herbs in and get in after them. Empty when nothing came of it, and then nothing was taken. */
export function soakWithHerbs<A>(g: GameContext, pool: Pool<A>, may: boolean): string[] {
  const s = g.state;
  if (herbsWhy(s, pool, may)) return [];
  const said = gainAt(g, 'pool.herbs', { body: true });
  if (!hadLesson(s)) return [];
  for (const { itemId, qty } of herbsOf(pool)) payAnyGrade(s, itemId, qty);
  g.invalidate();
  return said;
}
export const soakInBath = <A>(g: GameContext, pool: Pool<A>, may: boolean): boolean => bathHere(g.state, pool, may) && takeBath(g);
