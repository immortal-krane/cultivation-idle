// Blessings (docs/world-plan/TWO-LANDS-PLAN.md, S6): a second place like the meal's, and one in it at a time. A new one takes the
// place of the old. Each is small and does one thing, so they carry no modifiers: whoever they are for asks for them by name.
import { BLESSINGS, type BlessingId } from '../../data/steamCrafts';
import type { GameContext, GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { metToday, noteMet } from './known';

const SLOT = 'blessing.';
/** What every page of the Steam world's own gains says to a Ranked Ascent cultivator. */
export const RANKED = 'In Ranked Ascent the world gives nobody anything of this kind.';

export function activeBlessing(s: GameState): BlessingId | null {
  const id = s.buffs.find((b) => b.id.startsWith(SLOT))?.id.slice(SLOT.length);
  return id && Object.hasOwn(BLESSINGS, id) ? (id as BlessingId) : null;
}
export const holdsBlessing = (s: GameState, id: BlessingId): boolean => s.buffs.some((b) => b.id === SLOT + id);

function bless(g: GameContext, id: BlessingId): void {
  const s = g.state;
  const def = BLESSINGS[id];
  s.buffs = s.buffs.filter((b) => !b.id.startsWith(SLOT));
  s.buffs.push({ id: SLOT + id, name: def.name, kind: 'pill', modifiers: [], remainingSec: def.durationSec });
  g.log(`${def.name}. ${def.line}`, 'success');
  g.invalidate();
}

/** Why no blessing is to be had at this place now, or null. */
export function blessWhy(s: GameState, place: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  return metToday(s, `${place}.blessed`) ? 'You have had your answer here today.' : null;
}
/** The blessing of a place, once on any day there. A cord is no place's to give: it is tied on (tieCord). */
export function blessAt(g: GameContext, place: string, id: BlessingId): boolean {
  if (id !== 'fishing' || blessWhy(g.state, place) || !noteMet(g.state, `${place}.blessed`)) return false;
  bless(g, id);
  return true;
}

export function cordWhy(s: GameState): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (itemCount(s, 'blessing_cord') < 1) return 'You have no blessing cord.';
  if (holdsBlessing(s, 'cord')) return 'You have one tied on already.';
  return s.map.travellingTo !== null ? 'You are on the road. It is tied on before a journey.' : null;
}
export function tieCord(g: GameContext): boolean {
  if (cordWhy(g.state) || !removeItem(g.state, 'blessing_cord', 1)) return false;
  bless(g, 'cord');
  return true;
}
/** The journey is over, and it has come off in the water. */
export function dropCord(s: GameState): void {
  s.buffs = s.buffs.filter((b) => b.id !== `${SLOT}cord`);
}
