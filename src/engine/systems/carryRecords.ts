// The facts a life records, and the claims made against what the last one carried (data/carry.ts).
// Only state and data here, so the systems that do the deeds can import it without a circle; what
// needs more than that is in systems/carry.ts.
//
// Deeds are recorded whether or not the perk that reads them is engraved: it can be engraved at the
// wheel, after the deed. The field itself is made only by the first record, so an older save, and a
// new one, carry nothing until something happens.

import { VERSE_RELEASES, ALMANAC_KINDS, INCENSE_HELPED, INCENSE_PLACES, type BonesWay, BOSSES_REMEMBERED, DISCIPLE_TASKS, KIND_DEEDS, WALL_REFUND_SHARE, type CarryPerk } from '../../data/carry';
import { MONSTERS, PATHS } from '../../data/combat';
import type { PathId } from '../../data/types';
import { DEMONS } from '../../data/heartDemon';
import { WOUNDS } from '../../data/aroundFights';
import { OPPORTUNITY_BY_ID } from '../../data/opportunities';
import { BEAST_BY_ID } from '../../data/beasts';
import { CROPS } from '../../data/farming';
import { SECT_BY_ID } from '../../data/sects';
import { TREASURE_BY_ID } from '../../data/treasures';
import { ACQUIRED_BY_ID } from '../../data/physiques';
import { ITEMS } from '../../data/items';
import { ALL_DAO_ORDER, type DaoId } from '../../data/daos';
import { PERK_BY_ID } from '../../data/legacy';
import { LOST_RECIPES } from '../../data/roads';
import { SECLUSION_BY_ID } from '../../data/seclusion';
import { addStat, type CarryState, type GameContext, type GameState } from '../state';
import type { SkillActionDef } from '../../data/types';
import { addItem } from './inventory';
import { chance } from '../rng';

export const newCarry = (): CarryState => ({ life: {}, picks: {}, active: {} });

export function carryOf(state: GameState): CarryState {
  return (state.legacy.carry ??= newCarry());
}

export const carries = (state: GameState, perk: CarryPerk): boolean => (state.legacy.perks[perk] ?? 0) > 0;

/** A perk good once a life, engraved and not yet used in this one. */
export const readyThisLife = (state: GameState, perk: CarryPerk): boolean => carries(state, perk) && !state.legacy.carry?.active.spent?.includes(perk);
export const spentThisLife = (state: GameState, perk: CarryPerk): boolean => !!state.legacy.carry?.active.spent?.includes(perk);

export function spendThisLife(state: GameState, perk: CarryPerk): void {
  const a = carryOf(state).active;
  if (!(a.spent ??= []).includes(perk)) a.spent.push(perk);
}

/** Latest last, each once, and never more than `cap`. */
function remember<T>(list: T[], value: T, cap: number, same: (a: T, b: T) => boolean = (a, b) => a === b): T[] {
  return [...list.filter((x) => !same(x, value)), value].slice(-cap);
}

/** Name on the Gate: whether this sect remembers your name, and its gate has not yet opened for it. */
export function gateWaiting(state: GameState, sectId: string): boolean {
  const gate = state.legacy.carry?.active.gate;
  return !!gate && !gate.used && gate.sectId === sectId && carries(state, 'nameOnGate');
}

/** Smith's Own Bones: the way this body, finished in a life before, is forged again; null if not. */
export function bonesFor(state: GameState, body: string): BonesWay | null {
  const b = state.legacy.carry?.active.bones;
  return b && b.body === body && carries(state, 'smithsOwnBones') ? b.way : null;
}

/** Incense Across Lifetimes: a village or caravan met, helped or turned away. */
export function notePlace(state: GameState, id: string, uid: number, choiceId: string, success: boolean, place: string): void {
  if (!(id in INCENSE_PLACES)) return;
  const life = carryOf(state).life;
  const entry = { key: `${state.legacy.lives + 1}:${uid}`, id, helped: success && INCENSE_HELPED[id] === choiceId, place };
  life.places = [...(life.places ?? []), entry].slice(-12);
}

/** Last Good Seed: a crop harvested this life. */
export function noteHarvest(state: GameState, cropId: string): void {
  const life = carryOf(state).life;
  if (!(life.harvested ??= []).includes(cropId)) life.harvested.push(cropId);
}

/** Bloodline Ledger: a pairing that laid an egg, as `first+second` kinds. */
export const pairingKey = (first: string, second: string) => `${first}+${second}`;

export function notePairing(state: GameState, first: string, second: string): void {
  const life = carryOf(state).life;
  life.pairings = remember(life.pairings ?? [], pairingKey(first, second), 12);
}

/** Whether the ledger carried waits for this pairing. */
export function ledgerWaiting(state: GameState, first: string, second: string): boolean {
  const l = state.legacy.carry?.active.ledger;
  return !!l && !l.used && carries(state, 'bloodlineLedger') && l.key === pairingKey(first, second);
}

/** The Road Not Taken: an ordinary encounter let pass, for the next life to meet once more. */
export function noteDeclined(state: GameState, id: string): void {
  const def = OPPORTUNITY_BY_ID[id];
  if (!def || def.followUpOnly || def.rival || def.companion || def.echo) return;
  const life = carryOf(state).life;
  life.declined = remember(life.declined ?? [], id, 12);
}

/** Off Hand: a path taken up as the second path, for the next life to remember. */
export function noteSecondPath(state: GameState, path: PathId): void {
  const life = carryOf(state).life;
  life.seconds = remember(life.seconds ?? [], path, 8);
}

// ── The Wall Remembers ──────────────────────────────────────────────────────────────────────────

/**
 * The Qi a failed breakthrough gives back: half of what it took, once for each realm an earlier life
 * broke into. Nothing taken gives nothing back, and leaves the realm's once unused.
 */
export function wallRefund(state: GameState, target: number, lost: number): number {
  if (!carries(state, 'wallRemembers') || lost <= 0 || target > state.legacy.highestRealm) return 0;
  if (state.legacy.carry?.active.wall?.realms.includes(target)) return 0;
  const back = lost * WALL_REFUND_SHARE;
  const wall = (carryOf(state).active.wall ??= { realms: [], refunded: 0 });
  wall.realms.push(target);
  wall.refunded += back;
  wall.last = { realm: target, qi: back };
  return back;
}

// ── The Unfinished Verse ────────────────────────────────────────────────────────────────────────

/** Comprehension this life earned by its own work, in points of 100 a level. */
export function noteDaoEarned(state: GameState, id: DaoId, points: number): void {
  if (points <= 0) return;
  const earned = (carryOf(state).life.daoEarned ??= {});
  earned[id] = (earned[id] ?? 0) + points;
}

/** A third of the verse waiting on this Dao, given at a genuine gain; the last third spends it. 0 when there is none. */
export function claimVerse(state: GameState, id: DaoId): number {
  const verse = state.legacy.carry?.active.verse;
  if (!verse || verse.used || verse.dao !== id || !carries(state, 'unfinishedVerse')) return 0;
  const left = verse.left ?? VERSE_RELEASES;
  verse.left = left - 1;
  if (verse.left <= 0) verse.used = true;
  return verse.points / VERSE_RELEASES;
}

// ── A Familiar Opponent ─────────────────────────────────────────────────────────────────────────

export function noteBoss(state: GameState, monsterId: string): void {
  const life = carryOf(state).life;
  life.bosses = remember(life.bosses ?? [], monsterId, BOSSES_REMEMBERED);
}

/**
 * A Familiar Opponent (Imprint Tree): every boss an earlier life defeated forgets its habit the first
 * time it would show against you in this life.
 */
export function familiarWaiting(state: GameState, monsterId: string): boolean {
  return carries(state, 'familiarOpponent') && !!state.legacy.marks?.beaten?.includes(monsterId) && !state.legacy.carry?.life.imp?.familiarUsed?.includes(monsterId);
}

/** Spend it: the habit is showing now. False when there is nothing to spend. */
export function claimFamiliar(state: GameState, monsterId: string): boolean {
  if (!familiarWaiting(state, monsterId)) return false;
  const life = (carryOf(state).life.imp ??= {});
  life.familiarUsed = [...(life.familiarUsed ?? []), monsterId];
  return true;
}

// ── The Master's Margin ─────────────────────────────────────────────────────────────────────────

export function noteLostRecipe(state: GameState, recipeId: string): void {
  const life = carryOf(state).life;
  life.recipes = remember(life.recipes ?? [], recipeId, LOST_RECIPES.length);
}

// ── Loading ─────────────────────────────────────────────────────────────────────────────────────

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strings = (v: unknown, known: (id: string) => boolean): string[] | undefined =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && known(x)) : undefined;

/**
 * Make a loaded carry safe to read: a part of the wrong shape, or naming what the game no longer has,
 * is dropped. The save's other repairs are in save.ts.
 */
export function repairCarry(state: GameState): void {
  const raw = state.legacy.carry as unknown;
  if (raw === undefined) return;
  if (!isRecord(raw)) {
    delete state.legacy.carry;
    return;
  }
  const c = raw as unknown as CarryState;
  if (!isRecord(c.life)) c.life = {};
  if (!isRecord(c.picks)) c.picks = {};
  if (!isRecord(c.active)) c.active = {};
  const boss = (id: string) => !!MONSTERS[id];
  const recipe = (id: string) => LOST_RECIPES.some((r) => r.id === id);
  const dao = (id: unknown) => ALL_DAO_ORDER.includes(id as DaoId);
  const kind = (k: unknown) => isRecord(k) && typeof k.key === 'string' && typeof k.deed === 'string' && k.deed in KIND_DEEDS;
  const task = (t: unknown) => DISCIPLE_TASKS.some((x) => x.id === t);

  const life = c.life;
  life.bosses = strings(life.bosses, boss);
  life.recipes = strings(life.recipes, recipe);
  life.deeds = Array.isArray(life.deeds) ? life.deeds.filter(kind) : undefined;
  if (life.truths !== undefined) life.truths = Array.isArray(life.truths) ? life.truths.filter((n) => Number.isInteger(n)) : undefined;
  life.wounds = strings(life.wounds, (id) => id in WOUNDS);
  if (c.active.gate && !(isRecord(c.active.gate) && typeof c.active.gate.sectId === 'string' && SECT_BY_ID[c.active.gate.sectId])) delete c.active.gate;
  if (c.picks.chair !== undefined && !(typeof c.picks.chair === 'string' && TREASURE_BY_ID[c.picks.chair])) delete c.picks.chair;
  if (c.active.chair && !(isRecord(c.active.chair) && typeof c.active.chair.defId === 'string' && TREASURE_BY_ID[c.active.chair.defId])) delete c.active.chair;
  const twin = (t: unknown) => Array.isArray(t) && t.length === 2 && t[0] !== t[1] && t.every((id) => dao(id));
  if (c.picks.twins !== undefined && !twin(c.picks.twins)) delete c.picks.twins;
  if (c.active.twins && !(isRecord(c.active.twins) && twin(c.active.twins.daos))) delete c.active.twins;
  const place = (p: unknown) => isRecord(p) && typeof p.id === 'string' && p.id in INCENSE_PLACES && typeof p.helped === 'boolean' && typeof p.place === 'string';
  life.places = Array.isArray(life.places) ? life.places.filter((p) => place(p) && typeof p.key === 'string') : undefined;
  if (c.picks.incense !== undefined && typeof c.picks.incense !== 'string') delete c.picks.incense;
  if (c.active.incense && !place(c.active.incense)) delete c.active.incense;
  const almanac = (id: unknown) => typeof id === 'string' && !!ITEMS[id] && (ALMANAC_KINDS as readonly string[]).includes(ITEMS[id].category);
  if (c.picks.almanac !== undefined && !almanac(c.picks.almanac)) delete c.picks.almanac;
  if (c.active.almanac && !(isRecord(c.active.almanac) && almanac(c.active.almanac.itemId))) delete c.active.almanac;
  const bones = (b: unknown) => isRecord(b) && typeof b.body === 'string' && !!ACQUIRED_BY_ID[b.body] && (b.way === 'quick' || b.way === 'forgive');
  if (c.picks.bones !== undefined && !bones(c.picks.bones)) delete c.picks.bones;
  if (c.active.bones && !bones(c.active.bones)) delete c.active.bones;
  const seedItem = (id: string) => CROPS.some((c) => c.seed === id);
  life.harvested = strings(life.harvested, (id) => CROPS.some((c) => c.id === id));
  if (c.picks.seed !== undefined && !(typeof c.picks.seed === 'string' && seedItem(c.picks.seed))) delete c.picks.seed;
  if (c.active.seed && !(isRecord(c.active.seed) && typeof c.active.seed.itemId === 'string' && seedItem(c.active.seed.itemId))) delete c.active.seed;
  const pairing = (k: string) => k.split('+').length === 2 && k.split('+').every((id) => !!BEAST_BY_ID[id]);
  life.pairings = strings(life.pairings, pairing);
  if (c.picks.ledger !== undefined && !(typeof c.picks.ledger === 'string' && pairing(c.picks.ledger))) delete c.picks.ledger;
  if (c.active.ledger && !(isRecord(c.active.ledger) && typeof c.active.ledger.key === 'string' && pairing(c.active.ledger.key))) delete c.active.ledger;
  life.declined = strings(life.declined, (id) => !!OPPORTUNITY_BY_ID[id]);
  if (c.picks.road !== undefined && !(typeof c.picks.road === 'string' && OPPORTUNITY_BY_ID[c.picks.road])) delete c.picks.road;
  life.seconds = strings(life.seconds, (id) => id in PATHS) as PathId[] | undefined;
  if (c.picks.offHand !== undefined && !(typeof c.picks.offHand === 'string' && c.picks.offHand in PATHS)) delete c.picks.offHand;
  if (life.mirror !== undefined) {
    life.mirror = isRecord(life.mirror)
      ? Object.fromEntries(Object.entries(life.mirror).filter(([id, m]) => id in DEMONS && isRecord(m) && (m.answer === 'own' || m.answer === 'deny')))
      : undefined;
  }
  if (life.daoEarned !== undefined) {
    life.daoEarned = isRecord(life.daoEarned) ? Object.fromEntries(Object.entries(life.daoEarned).filter(([id, n]) => dao(id) && Number.isFinite(n))) : undefined;
  }

  const a = c.active;
  if (a.wall && !(Array.isArray(a.wall.realms) && Number.isFinite(a.wall.refunded))) delete a.wall;
  if (a.verse && !(dao(a.verse.dao) && Number.isFinite(a.verse.points))) delete a.verse;
  if (a.verse && a.verse.left !== undefined && !(Number.isInteger(a.verse.left) && a.verse.left >= 0)) delete a.verse.left;
  if (a.familiar && !boss(a.familiar.monsterId)) delete a.familiar;
  if (a.margin && !recipe(a.margin.recipe)) delete a.margin;
  if (a.kindness && !kind(a.kindness.deed)) delete a.kindness;
  if (a.disciple && !(isRecord(a.disciple.who) && task(a.disciple.who.task) && Number.isFinite(a.disciple.who.startedSec))) delete a.disciple;
  if (a.road && !(isRecord(a.road) && typeof a.road.id === 'string' && OPPORTUNITY_BY_ID[a.road.id])) delete a.road;
  if (a.offHand && !(isRecord(a.offHand) && a.offHand.path in PATHS && Number.isFinite(a.offHand.level))) delete a.offHand;
  if (a.breath && !(isRecord(a.breath.held) && typeof a.breath.held.termId === 'string' && SECLUSION_BY_ID[a.breath.held.termId] && Number.isFinite(a.breath.servedDays) && Array.isArray(a.breath.held.missed) && Array.isArray(a.breath.held.momentDays))) delete a.breath;
  if (a.spent !== undefined) a.spent = strings(a.spent, (id) => id in PERK_BY_ID) as CarryPerk[] | undefined;
  if (c.picks.disciple && !(task(c.picks.disciple.task) && Number.isFinite(c.picks.disciple.startedSec))) delete c.picks.disciple;
  // The rework of 2026-12-06: First Mountain, The Hunter's List, Heaven's Favour, and the almanac's and vault's counts.
  const count = (n: unknown) => n === undefined || (Number.isInteger(n) && (n as number) >= 0);
  if (life.mountainSec !== undefined && !(Number.isFinite(life.mountainSec) && life.mountainSec >= 0)) delete life.mountainSec;
  const drop = (m: unknown) => isRecord(m) && typeof m.monsterId === 'string' && !!MONSTERS[m.monsterId] && typeof m.itemId === 'string' && !!ITEMS[m.itemId];
  if (life.hunt !== undefined && !(drop(life.hunt) && count(life.hunt.dry) && life.hunt.dry !== undefined)) delete life.hunt;
  if (life.heaven !== undefined) {
    if (!(isRecord(life.heaven) && Array.isArray(life.heaven.realms))) delete life.heaven;
    else {
      life.heaven.realms = life.heaven.realms.filter((n) => Number.isInteger(n));
      if (life.heaven.mark !== undefined && !(drop(life.heaven.mark) && Number.isInteger(life.heaven.mark.realm))) delete life.heaven.mark;
    }
  }
  if (a.almanac && !(count(a.almanac.count) && (a.almanac.retargeted === undefined || Number.isInteger(a.almanac.retargeted)))) {
    delete a.almanac.count;
    delete a.almanac.retargeted;
  }
}

/**
 * Traveling Almanac (Imprint Tree): a gathering done whose sure output is a herb, ore or wood has
 * `odds` of one more of it (the first such output). Rolled after the double haul, outside its cap.
 */
export function almanacGather(g: GameContext, def: SkillActionDef, odds: number, by?: string): boolean {
  const s = g.state;
  if (!carries(s, 'travelingAlmanac')) return false;
  const out = def.outputs.find((o) => o.chance === undefined && almanacKind(o.itemId));
  if (!out || !chance(s.rng, odds)) return false;
  addItem(s, out.itemId, 1);
  addStat(s, `made_${out.itemId}`, 1);
  if (!by) g.log(`📖 The almanac of a life before knew this place: one more ${ITEMS[out.itemId].name}.`, 'find');
  return true;
}

/** Whether the almanac counts this good: a herb, ore or wood. */
export const almanacKind = (itemId: string): boolean => (ALMANAC_KINDS as readonly string[]).includes(ITEMS[itemId]?.category ?? '') && ITEMS[itemId]?.category !== 'material';
