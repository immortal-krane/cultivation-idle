import { ALL_DAO_ORDER, DAOS, MASTERY_KEYS, MAX_DAO_LEVEL } from '../../data/daos';
import { abilityValue, atUnity } from './daoAbilities';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { Modifier } from '../../data/types';
import { MYRIAD_BONUS_EVERY, MYRIAD_BONUS_PCT, MYRIAD_FROM_UNITY, MYRIAD_PER_EPOCH, MYRIAD_PER_REALM, SMALL_DAOS_TOTAL, UNIVERSE_REALM, UNIVERSES, type EpochDef, type UniverseKey } from '../../data/universe';
import { addStat, type GameContext, type GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { localDateKey } from './time';
import { amount } from '../numText';

// Your universe (data/universe.ts): kept in the legacy, so it outlives every life. Begun epoch by
// epoch at Dao Ancestor, shaped by the hours you cultivate, and finished by choosing how it formed.
// From Origin Emperor there is a second, made the same way beside it with epochs of its own; and a
// Genesis Supreme can unmake the shape of an epoch already formed, in either, and make it again.

/** A universe's record in the legacy. */
function world(state: GameState, which: UniverseKey) {
  return which === 'first' ? state.legacy.universe : state.legacy.universe2;
}

/** The epoch being forged now (or next), or null once all are done. */
export function currentEpoch(state: GameState, which: UniverseKey = 'first'): EpochDef | null {
  return UNIVERSES[which].epochs[world(state, which).epoch] ?? null;
}

/** Your understanding of an epoch's Daos: the sum of your levels in them. */
export function epochLevels(state: GameState, epoch: EpochDef): number {
  return epoch.daos.reduce((sum, id) => sum + (state.daos[id]?.level ?? 0), 0);
}

/** What an epoch asks to begin. The World's Heart asks one fewer, never below one. */
export function epochOffering(state: GameState, epoch: EpochDef): number {
  return Math.max(1, epoch.fragments - (atUnity(state, 'world') ? 1 : 0));
}

/** Why the next epoch cannot be begun now, or null. */
export function beginBlocker(state: GameState, which: UniverseKey = 'first'): string | null {
  const u = world(state, which);
  const def = UNIVERSES[which];
  const epoch = currentEpoch(state, which);
  if (!epoch) return 'This universe is whole.';
  if (u.begun) return 'It is already taking shape.';
  if (state.player.realm < def.realm) return `Only a ${realmTitle(def.realm)} can shape this world. It waits for you to climb back.`;
  const have = epochLevels(state, epoch);
  if (have < epoch.levels) return `Needs ${epoch.levels} levels across its Daos; you have ${have}.`;
  if (itemCount(state, def.offering) < epochOffering(state, epoch)) return `Needs ${epochOffering(state, epoch)} ${ITEMS[def.offering].name}s; you have ${itemCount(state, def.offering)}.`;
  return null;
}

/** Begin the next epoch: its offering is given up, and it starts to take shape as you cultivate. */
export function beginEpoch(ctx: GameContext, which: UniverseKey = 'first'): boolean {
  const s = ctx.state;
  if (beginBlocker(s, which)) return false;
  const epoch = currentEpoch(s, which)!;
  removeItem(s, UNIVERSES[which].offering, epochOffering(s, epoch));
  const u = world(s, which);
  u.begun = true;
  u.hours = 0;
  ctx.log(`🌌 You begin the ${epoch.name} of ${UNIVERSES[which].name.toLowerCase()}. It will take shape as you cultivate.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Whether the epoch underway is whole and waits for you to choose how it formed. */
export function epochReady(state: GameState, which: UniverseKey = 'first'): boolean {
  const u = world(state, which);
  const epoch = currentEpoch(state, which);
  return !!epoch && u.begun && u.hours >= epoch.hours;
}

/**
 * Whether this universe is taking shape now: begun, at its realm, and not yet whole. Whatever you are
 * doing: it counted only meditating or sealed in seclusion, which told a Dao Ancestor to stop playing
 * for days and made cultivation speed pointless (inirlan). The days an epoch takes are the same.
 */
export function shaping(state: GameState, which: UniverseKey = 'first'): boolean {
  const u = world(state, which);
  return u.begun && !epochReady(state, which) && state.player.realm >= UNIVERSES[which].realm;
}

/** How fast an epoch takes shape: Held Whole (data/daoAbilities.ts) quickens it. The page's timers use this too. */
export function shapingSpeed(state: GameState): number {
  return 1 + abilityValue(state, 'world') / 100;
}

/** Each moment shapes the epoch underway in each universe. */
export function tickUniverse(ctx: GameContext, dt: number): void {
  const s = ctx.state;
  for (const which of Object.keys(UNIVERSES) as UniverseKey[]) {
    if (!shaping(s, which)) continue;
    const epoch = currentEpoch(s, which)!;
    const u = world(s, which);
    u.hours = Math.min(epoch.hours, u.hours + (dt / 3600) * shapingSpeed(s));
    if (epochReady(s, which)) {
      ctx.log(`🌌 The ${epoch.name} is whole. Choose how it formed, on the Universe page.`, 'realm');
      ctx.invalidate();
    }
  }
}

/** Choose how the epoch formed: its shape, and the bonus it gives every life from now on. */
export function chooseShape(ctx: GameContext, shapeId: string, which: UniverseKey = 'first'): boolean {
  const s = ctx.state;
  const epoch = currentEpoch(s, which);
  const shape = epoch?.shapes.find((x) => x.id === shapeId);
  if (!epoch || !shape || !epochReady(s, which)) return false;
  const u = world(s, which);
  u.shapes.push(shape.id);
  u.epoch++;
  u.begun = false;
  u.hours = 0;
  addStat(s, 'epochsForged');
  ctx.log(
    u.epoch >= UNIVERSES[which].epochs.length
      ? `🌌 ${shape.name}: the last epoch is shaped, and ${UNIVERSES[which].name.toLowerCase()} is whole. It will be there in every life you live.`
      : `🌌 ${shape.name}: the ${epoch.name} is shaped. It is yours in every life from now on.`,
    'realm',
  );
  ctx.invalidate();
  return true;
}

/** The shapes chosen, each with the epoch it shaped. */
export function chosenShapes(state: GameState, which: UniverseKey = 'first'): { epoch: EpochDef; shape: EpochDef['shapes'][number] }[] {
  return world(state, which).shapes.flatMap((id, i) => {
    const epoch = UNIVERSES[which].epochs[i];
    const shape = epoch?.shapes.find((x) => x.id === id);
    return epoch && shape ? [{ epoch, shape }] : [];
  });
}

// ── Unmaking and remaking (Genesis Supreme) ──────────────
//
// A Genesis Supreme can unmake an epoch already formed, in either universe, and choose again how it
// formed: once a day, for shards of chaos law. The epoch stays forged; only its shape changes.

export const REMAKE_REALM = 32;
export const REMAKE_COST = 3;
const REMAKE_OFFERING = 'law_shard';

/** Whether today's one remake, shared by both universes, has been used. */
export function remakeSpent(state: GameState, now: number): boolean {
  return state.beyond.remakeDay === localDateKey(now);
}

/** Why this epoch cannot be remade into this shape now, or null. */
export function remakeBlocker(state: GameState, which: UniverseKey, index: number, shapeId: string, now: number): string | null {
  if (state.player.realm < REMAKE_REALM) return `Unmaking and remaking is a ${realmTitle(REMAKE_REALM)}’s.`;
  const u = world(state, which);
  const epoch = UNIVERSES[which].epochs[index];
  if (!epoch || index >= u.shapes.length) return 'Only an epoch already formed can be unmade.';
  if (!epoch.shapes.some((x) => x.id === shapeId)) return 'That is not a shape it could take.';
  if (u.shapes[index] === shapeId) return 'It already has that shape.';
  if (remakeSpent(state, now)) return 'You have unmade an epoch today. Tomorrow.';
  if (itemCount(state, REMAKE_OFFERING) < REMAKE_COST) return `Needs ${REMAKE_COST} ${ITEMS[REMAKE_OFFERING].name}s; you have ${itemCount(state, REMAKE_OFFERING)}.`;
  return null;
}

export function remakeShape(ctx: GameContext, which: UniverseKey, index: number, shapeId: string, now: number): boolean {
  const s = ctx.state;
  if (remakeBlocker(s, which, index, shapeId, now)) return false;
  const epoch = UNIVERSES[which].epochs[index];
  const shape = epoch.shapes.find((x) => x.id === shapeId)!;
  removeItem(s, REMAKE_OFFERING, REMAKE_COST);
  world(s, which).shapes[index] = shapeId;
  s.beyond.remakeDay = localDateKey(now);
  addStat(s, 'shapesRemade');
  ctx.log(`🕳️ You unmake the ${epoch.name} and make it again: ${shape.name}.`, 'realm');
  ctx.invalidate();
  return true;
}

/** What your universes give you, in this life and every other. */
export function universeSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const myriad = myriadDaos(state);
  const pct = Math.floor(myriad / MYRIAD_BONUS_EVERY) * MYRIAD_BONUS_PCT;
  const small = pct > 0 ? [{ source: `The small Daos of your universe (${amount(myriad)})`, modifiers: MASTERY_KEYS.map((key) => ({ key, value: pct })) }] : [];
  return [...small, ...(Object.keys(UNIVERSES) as UniverseKey[]).flatMap((which) => {
    const shapes = chosenShapes(state, which);
    if (!shapes.length) return [];
    return [{ source: `${UNIVERSES[which].name} (${shapes.length} of ${UNIVERSES[which].epochs.length} epochs)`, modifiers: shapes.flatMap((x) => x.shape.modifiers) }];
  })];
}

/** The Daos you hold at Unity, in this life or a past one. */
function unityDaos(state: GameState): number {
  return ALL_DAO_ORDER.filter((id) => (state.legacy.remembered?.daos[id] ?? 0) >= MAX_DAO_LEVEL || state.daos[id]?.level >= MAX_DAO_LEVEL).length;
}

/**
 * How many small Daos have taken their places in your universe. None until the first epoch has formed:
 * before that there is no world for them to be in. Worked out, not kept, so it can only ever match what you
 * have done.
 */
export function smallDaos(state: GameState): number {
  const formed = state.legacy.universe.epoch + state.legacy.universe2.epoch;
  if (formed <= 0) return 0;
  const realms = Math.max(0, Math.max(state.legacy.highestRealm, state.player.realm) - UNIVERSE_REALM);
  return Math.min(SMALL_DAOS_TOTAL, formed * MYRIAD_PER_EPOCH + realms * MYRIAD_PER_REALM + Math.floor((unityDaos(state) * MYRIAD_FROM_UNITY) / ALL_DAO_ORDER.length));
}

/** The Three Thousand so far: the small Daos, and your own Daos at Unity among them. */
export function myriadDaos(state: GameState): number {
  const small = smallDaos(state);
  return small > 0 ? small + unityDaos(state) : 0;
}

/** The Daos an epoch asks for, by name, for the page. */
export function epochDaoNames(epoch: EpochDef): string {
  return epoch.daos.map((id) => DAOS[id].name.replace(/^Dao of (the )?/, '')).join(', ');
}
