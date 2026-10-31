import { DAOS } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { Modifier } from '../../data/types';
import { EPOCHS, UNIVERSE_REALM, type EpochDef } from '../../data/universe';
import { addStat, type GameContext, type GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { inSeclusion } from './seclusion';

// Your universe (data/universe.ts): kept in the legacy, so it outlives every life. Begun epoch by
// epoch at Dao Ancestor, shaped by the hours you cultivate, and finished by choosing how it formed.

const FRAGMENT = 'dao_fragment';

/** The epoch being forged now (or next), or null once all nine are done. */
export function currentEpoch(state: GameState): EpochDef | null {
  return EPOCHS[state.legacy.universe.epoch] ?? null;
}

/** Your understanding of an epoch's Daos: the sum of your levels in them. */
export function epochLevels(state: GameState, epoch: EpochDef): number {
  return epoch.daos.reduce((sum, id) => sum + (state.daos[id]?.level ?? 0), 0);
}

/** Why the next epoch cannot be begun now, or null. */
export function beginBlocker(state: GameState): string | null {
  const u = state.legacy.universe;
  const epoch = currentEpoch(state);
  if (!epoch) return 'Your universe is whole.';
  if (u.begun) return 'It is already taking shape.';
  if (state.player.realm < UNIVERSE_REALM) return `Only a ${realmTitle(UNIVERSE_REALM)} can shape a world. Your universe waits for you to climb back.`;
  const have = epochLevels(state, epoch);
  if (have < epoch.levels) return `Needs ${epoch.levels} levels across its Daos; you have ${have}.`;
  if (itemCount(state, FRAGMENT) < epoch.fragments) return `Needs ${epoch.fragments} ${ITEMS[FRAGMENT].name}s; you have ${itemCount(state, FRAGMENT)}.`;
  return null;
}

/** Begin the next epoch: its Dao Fragments are given up, and it starts to take shape as you cultivate. */
export function beginEpoch(ctx: GameContext): boolean {
  const s = ctx.state;
  if (beginBlocker(s)) return false;
  const epoch = currentEpoch(s)!;
  removeItem(s, FRAGMENT, epoch.fragments);
  s.legacy.universe.begun = true;
  s.legacy.universe.hours = 0;
  ctx.log(`🌌 You begin the ${epoch.name} of your universe. It will take shape as you cultivate.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Whether the epoch underway is whole and waits for you to choose how it formed. */
export function epochReady(state: GameState): boolean {
  const u = state.legacy.universe;
  const epoch = currentEpoch(state);
  return !!epoch && u.begun && u.hours >= epoch.hours;
}

/** Whether your cultivation is shaping your universe now: at Dao Ancestor, meditating or sealed in seclusion. */
export function shaping(state: GameState): boolean {
  const u = state.legacy.universe;
  return u.begun && !epochReady(state) && state.player.realm >= UNIVERSE_REALM && (state.action?.type === 'meditate' || inSeclusion(state));
}

/** Each moment of cultivation at Dao Ancestor shapes the epoch underway. */
export function tickUniverse(ctx: GameContext, dt: number): void {
  const s = ctx.state;
  if (!shaping(s)) return;
  const epoch = currentEpoch(s)!;
  s.legacy.universe.hours = Math.min(epoch.hours, s.legacy.universe.hours + dt / 3600);
  if (epochReady(s)) {
    ctx.log(`🌌 The ${epoch.name} is whole. Choose how it formed, on the Universe page.`, 'realm');
    ctx.invalidate();
  }
}

/** Choose how the epoch formed: its shape, and the bonus it gives every life from now on. */
export function chooseShape(ctx: GameContext, shapeId: string): boolean {
  const s = ctx.state;
  const epoch = currentEpoch(s);
  const shape = epoch?.shapes.find((x) => x.id === shapeId);
  if (!epoch || !shape || !epochReady(s)) return false;
  const u = s.legacy.universe;
  u.shapes.push(shape.id);
  u.epoch++;
  u.begun = false;
  u.hours = 0;
  addStat(s, 'epochsForged');
  ctx.log(
    u.epoch >= EPOCHS.length
      ? `🌌 ${shape.name}: the last epoch is shaped, and your universe is whole. It will be there in every life you live.`
      : `🌌 ${shape.name}: the ${epoch.name} is shaped. It is yours in every life from now on.`,
    'realm',
  );
  ctx.invalidate();
  return true;
}

/** The shapes chosen, each with the epoch it shaped. */
export function chosenShapes(state: GameState): { epoch: EpochDef; shape: EpochDef['shapes'][number] }[] {
  return state.legacy.universe.shapes.flatMap((id, i) => {
    const epoch = EPOCHS[i];
    const shape = epoch?.shapes.find((x) => x.id === id);
    return epoch && shape ? [{ epoch, shape }] : [];
  });
}

/** What your universe gives you, in this life and every other. */
export function universeSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const shapes = chosenShapes(state);
  if (!shapes.length) return [];
  return [{ source: `Your universe (${shapes.length} of ${EPOCHS.length} epochs)`, modifiers: shapes.flatMap((x) => x.shape.modifiers) }];
}

/** The Daos an epoch asks for, by name, for the page. */
export function epochDaoNames(epoch: EpochDef): string {
  return epoch.daos.map((id) => DAOS[id].name.replace(/^Dao of (the )?/, '')).join(', ');
}

