import { ALL_DAO_ORDER, DAOS, MASTERY_KEYS, MAX_DAO_LEVEL } from '../../data/daos';
import { abilityValue, atUnity } from './daoAbilities';
import { MONSTERS } from '../../data/combat';
import { worthOf } from '../../data/highCrafting';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { SEASON_EPOCH_HOURS } from '../../data/rankedStart';
import type { BonusLayer, Modifier } from '../../data/types';
import { MYRIAD_BONUS_EVERY, MYRIAD_BONUS_PCT, MYRIAD_FROM_UNITY, MYRIAD_PER_EPOCH, MYRIAD_PER_REALM, SMALL_DAOS_TOTAL, UNIVERSE_REALM, UNIVERSES, type EpochDef, type UniverseKey } from '../../data/universe';
import { addStat, spendStones, type GameContext, type GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { isNatal } from './natal';
import { isFavourite } from './presets';
import { isLocked } from './settlement';
import { localDateKey } from './time';
import { amount, an } from '../numText';

// Your universe (data/universe.ts): kept in the legacy, so it outlives every life. Begun epoch by
// epoch at Dao Ancestor, shaped by the hours that pass, and finished by choosing how it formed.
// An epoch once begun and paid for goes on taking shape through death and every life after, from
// the first realm: only beginning the next one asks for the realm again (players, 2026-12: a
// reincarnation froze an epoch already paid for until the climb back to Dao Ancestor).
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
  if (state.player.realm < def.realm) return `Only ${an(realmTitle(def.realm))} can begin an epoch. The next one waits until you stand there again.`;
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
  delete u.works;
  ctx.log(`🌌 You begin the ${epoch.name} of ${UNIVERSES[which].name.toLowerCase()}. It will take shape as you cultivate.`, 'realm');
  ctx.invalidate();
  return true;
}

/** The hours an epoch takes to form: its own, or a season's 12 (data/rankedStart.ts). */
export function epochHours(state: GameState, epoch: EpochDef): number {
  return state.legacy.seasonal ? SEASON_EPOCH_HOURS : epoch.hours;
}

/** Whether the epoch underway is whole and waits for you to choose how it formed. */
export function epochReady(state: GameState, which: UniverseKey = 'first'): boolean {
  const u = world(state, which);
  const epoch = currentEpoch(state, which);
  return !!epoch && u.begun && u.hours >= epochHours(state, epoch);
}

/**
 * Whether this universe is taking shape now: begun and not yet whole. Whatever you are doing: it
 * counted only meditating or sealed in seclusion, which told a Dao Ancestor to stop playing for days
 * and made cultivation speed pointless (inirlan). And whatever realm you stand at: an epoch begun is
 * paid for, and a new life does not stop it.
 */
export function shaping(state: GameState, which: UniverseKey = 'first'): boolean {
  const u = world(state, which);
  return u.begun && !epochReady(state, which);
}

/**
 * How fast an epoch takes shape: an hour for an hour, and Held Whole (data/daoAbilities.ts) quickens
 * it while this life holds it awake. The page's timers use this too.
 */
export function shapingSpeed(state: GameState): number {
  return 1 + abilityValue(state, 'world') / 100;
}

/**
 * Why the epoch underway is at its plain pace when a past life quickened it: Held Whole sleeps
 * until this life's Dao of the World wakes again. Null when nothing was lost.
 */
export function shapingSlowed(state: GameState): string | null {
  if (shapingSpeed(state) > 1) return null;
  if ((state.legacy.remembered?.daos.world ?? 0) <= 0) return null;
  return 'At its plain pace, an hour for an hour. Held Whole quickened it in your last life, and will again once the Dao of the World wakes in this one.';
}

/**
 * Real seconds until the epoch under way is whole at its own pace (the idle audit, phase 2), or null
 * when none is taking shape. Wall-clock only: the three works shape more at once, and are shown apart.
 */
export function epochSecondsLeft(state: GameState, which: UniverseKey = 'first'): number | null {
  if (!shaping(state, which)) return null;
  const epoch = currentEpoch(state, which)!;
  return (Math.max(0, epochHours(state, epoch) - world(state, which).hours) * 3600) / shapingSpeed(state);
}

/** Each moment shapes the epoch underway in each universe. */
export function tickUniverse(ctx: GameContext, dt: number): void {
  const s = ctx.state;
  for (const which of Object.keys(UNIVERSES) as UniverseKey[]) {
    if (!shaping(s, which)) continue;
    const epoch = currentEpoch(s, which)!;
    const u = world(s, which);
    u.hours = Math.min(epochHours(s, epoch), u.hours + (dt / 3600) * shapingSpeed(s));
    if (epochReady(s, which)) {
      ctx.log(`🌌 The ${epoch.name} is whole. Choose how it formed, on the Universe page.`, 'realm');
      ctx.invalidate();
    }
  }
}

// ── The works of a forming world ─────────────────────────
//
// An epoch takes its days whatever you do, and a Dao Ancestor waiting on one had a full bar, a ring
// of spoils nobody wanted and nothing to spend a stone on (players, 2026-12). So a world taking
// shape can be given three works, each once an epoch: stone for its bones, the spoils of your hunts
// for its wilds, and what your crafts have made for its first people. Each shapes a fixed share of
// the epoch at once. Nothing is asked of the one who only waits: the epoch still comes whole at its
// own pace. And the works ask for the goods of the universe's own realm, which a life fresh from the
// wheel does not have, so they are the long life's to give.

/** The share of an epoch each work shapes at once. Three works: a little under a fifth of it. */
export const PROJECT_WORK_PCT = 6;
/** How many foes' worth of spirit stones the first work asks for. */
const WORK_STONE_KILLS = 500;
/** How many spoils, and how many crafted supplies, the other two ask for. */
const WORK_SPOILS = 150;
const WORK_SUPPLIES = 40;

export type ProjectWorkId = 'stone' | 'spoils' | 'supplies';
export const PROJECT_WORKS: { id: ProjectWorkId; name: string; description: string }[] = [
  { id: 'stone', name: 'Stone for its bones', description: 'Spirit stones, ground into the ground of it.' },
  { id: 'spoils', name: 'Spoils for its wilds', description: 'What your hunts have left you: cores, hides and bones of beasts of your own realm, seeded into its wilds.' },
  { id: 'supplies', name: 'Supplies for its first people', description: 'What your crafts have made: pills, talismans and food, left where its first people will find them.' },
];

/** The foes whose spoils a universe takes: those of its own realm or the one below, and beyond. */
function worthyFoes(which: UniverseKey) {
  return Object.values(MONSTERS).filter((m) => m.realm >= UNIVERSES[which].realm - 1);
}

const foeStones = new Map<UniverseKey, number>();
/** What one ordinary foe of the universe's realm carries in spirit stones. */
function stonesOfAFoe(which: UniverseKey): number {
  if (!foeStones.has(which)) {
    const foes = Object.values(MONSTERS).filter((m) => m.realm === UNIVERSES[which].realm && !m.boss);
    foeStones.set(which, foes.reduce((sum, m) => sum + (m.spiritStones[0] + m.spiritStones[1]) / 2, 0) / Math.max(1, foes.length));
  }
  return foeStones.get(which)!;
}

/** A number rounded to two figures, for a price that reads cleanly. */
function twoFigures(raw: number): number {
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, raw))) - 1);
  return Math.round(raw / unit) * unit;
}

/** The stones the first work asks: what five hundred foes of the universe's realm carry. */
export function workStones(which: UniverseKey): number {
  return Math.max(1000, twoFigures(stonesOfAFoe(which) * WORK_STONE_KILLS));
}

/**
 * The least a spoil or a supply must be worth at market to count: a quarter of what one foe of the
 * universe's realm carries. It keeps the works to the goods of that realm: a Dao Ancestor cannot
 * furnish a world with a novice's healing pills.
 */
export function workWorth(which: UniverseKey): number {
  return Math.max(1, twoFigures(stonesOfAFoe(which) / 4));
}

/**
 * The least a pill, talisman or meal must be worth at market to count as a supply: a banquet of the
 * universe's own realm, the cheapest thing its crafts make. It used to be the spoils' bar, a quarter
 * of a foe's purse, and crafts are priced far below purses: at a Dao Ancestor's universe it asked
 * 21B a pill when the best a cauldron made sold for tens of millions (players, 2026-12-04).
 */
export function supplyWorth(which: UniverseKey): number {
  return Math.max(1, twoFigures(worthOf(UNIVERSES[which].realm) / 10));
}

const spoilIds = new Map<UniverseKey, Set<string>>();
function spoilsOf(which: UniverseKey): Set<string> {
  if (!spoilIds.has(which)) {
    const ids = new Set<string>();
    // Not what an epoch is begun with, in either universe: that is never surplus.
    const offerings = new Set(Object.values(UNIVERSES).map((u) => u.offering));
    for (const m of worthyFoes(which)) {
      for (const l of m.loot) {
        const def = ITEMS[l.itemId];
        if (def && !def.equip && !def.teaches && !offerings.has(l.itemId) && def.sellPrice >= workWorth(which)) ids.add(l.itemId);
      }
    }
    spoilIds.set(which, ids);
  }
  return spoilIds.get(which)!;
}

/** What a work would take from the ring: the most plentiful first, never anything locked, starred or bonded. */
function workTakes(state: GameState, which: UniverseKey, id: ProjectWorkId): { itemId: string; qty: number }[] {
  if (id === 'stone') return [];
  const need = id === 'spoils' ? WORK_SPOILS : WORK_SUPPLIES;
  const spoils = spoilsOf(which);
  const fits = (itemId: string) => {
    const def = ITEMS[itemId];
    if (!def) return false;
    return id === 'spoils' ? spoils.has(itemId) : !!(def.pill || def.talisman || def.food) && !spoils.has(itemId) && def.sellPrice >= supplyWorth(which);
  };
  const free = Object.keys(state.bank)
    .filter((itemId) => state.bank[itemId] > 0 && fits(itemId) && !isLocked(state, itemId) && !isFavourite(state, `item:${ITEMS[itemId].baseId ?? itemId}`) && !isNatal(state, itemId))
    .sort((a, b) => state.bank[b] - state.bank[a] || a.localeCompare(b));
  const takes: { itemId: string; qty: number }[] = [];
  let left = need;
  for (const itemId of free) {
    if (left <= 0) break;
    const qty = Math.min(left, state.bank[itemId]);
    takes.push({ itemId, qty });
    left -= qty;
  }
  return takes;
}

export interface EpochProject {
  /** Hours each work shapes at once, and the hours still to give. */
  hoursEach: number;
  works: { id: ProjectWorkId; name: string; description: string; given: boolean; cost: string; takes: { itemId: string; qty: number }[]; blocker: string | null }[];
}

/** The works of the epoch underway, each with what it asks and why it cannot be given now; null when none is underway. */
export function epochProject(state: GameState, which: UniverseKey = 'first'): EpochProject | null {
  const u = world(state, which);
  const epoch = currentEpoch(state, which);
  if (!epoch || !u.begun || epochReady(state, which)) return null;
  const realm = UNIVERSES[which].realm;
  return {
    hoursEach: (epochHours(state, epoch) * PROJECT_WORK_PCT) / 100,
    works: PROJECT_WORKS.map((w) => {
      const given = !!u.works?.includes(w.id);
      const takes = workTakes(state, which, w.id);
      const have = takes.reduce((n, t) => n + t.qty, 0);
      const need = w.id === 'spoils' ? WORK_SPOILS : WORK_SUPPLIES;
      const cost =
        w.id === 'stone'
          ? `${amount(workStones(which))} spirit stones`
          : w.id === 'spoils'
            ? `${need} spoils of beasts of ${realmTitle(realm - 1)} or above`
            : `${need} pills, talismans or meals, each worth ${amount(supplyWorth(which))} spirit stones or more`;
      let blocker: string | null = null;
      if (given) blocker = 'Already given to this epoch.';
      else if (w.id === 'stone' && state.spiritStones < workStones(which)) blocker = `Needs ${amount(workStones(which))} spirit stones; you have ${amount(state.spiritStones)}.`;
      else if (w.id !== 'stone' && have < need) blocker = `Needs ${need}; your ring has ${have} it can spare (nothing locked, starred or bonded is taken).`;
      return { ...w, given, cost, takes, blocker };
    }),
  };
}

/** Give one work to the epoch underway: what it asks is used up, and its share of the epoch is shaped at once. */
export function giveToEpoch(ctx: GameContext, which: UniverseKey, id: ProjectWorkId): boolean {
  const s = ctx.state;
  const project = epochProject(s, which);
  const work = project?.works.find((w) => w.id === id);
  if (!project || !work || work.blocker) return false;
  if (id === 'stone') spendStones(s, workStones(which), 'universe');
  else for (const t of work.takes) removeItem(s, t.itemId, t.qty);
  const u = world(s, which);
  const epoch = currentEpoch(s, which)!;
  u.works = [...(u.works ?? []), id];
  u.hours = Math.min(epochHours(s, epoch), u.hours + project.hoursEach);
  ctx.log(`🌌 ${work.name}: the ${epoch.name} takes ${Math.round(project.hoursEach * 10) / 10} hours of its shape at once.`, 'realm');
  if (epochReady(s, which)) ctx.log(`🌌 The ${epoch.name} is whole. Choose how it formed, on the Universe page.`, 'realm');
  ctx.invalidate();
  return true;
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
  delete u.works;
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
  if (state.player.realm < REMAKE_REALM) return `Unmaking and remaking is ${an(realmTitle(REMAKE_REALM))}’s.`;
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
export function universeSources(state: GameState): { source: string; modifiers: Modifier[]; layer?: BonusLayer }[] {
  const myriad = myriadDaos(state);
  const pct = Math.floor(myriad / MYRIAD_BONUS_EVERY) * MYRIAD_BONUS_PCT;
  const small = pct > 0 ? [{ source: `The small Daos of your universe (${amount(myriad)})`, modifiers: MASTERY_KEYS.map((key) => ({ key, value: pct })) }] : [];
  return [...small, ...(Object.keys(UNIVERSES) as UniverseKey[]).flatMap((which) => {
    const shapes = chosenShapes(state, which);
    if (!shapes.length) return [];
    // The shapes you gave your universe are a layer of their own (the progression rework): kept from
    // life to life, they were worth a little less in every realm they stood through.
    return [{ source: `${UNIVERSES[which].name} (${shapes.length} of ${UNIVERSES[which].epochs.length} epochs)`, modifiers: shapes.flatMap((x) => x.shape.modifiers), layer: 'universe' as const }];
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
