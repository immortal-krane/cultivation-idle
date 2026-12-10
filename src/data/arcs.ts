import type { BaseElement, Modifier, ModifierKey } from './types';

/**
 * The long arcs (roadmap stage 57, Release 4; docs/STAGE-57-WORLD-PLAN.md): ages of gold and of
 * decline grown out of the eras, mortal kingdoms with a throne to hold, a town of your own below
 * your Cave Abode, and an inner world very late in the climb. Our own names and numbers.
 *
 * Not here, and waiting on the owner: the ancient seal wearing thin (it is the story's own seal,
 * data/story.ts) and the harder life by choice (its numbers are the owner's).
 */

// ── Ages ─────────────────────────────────────────────────

export type AgeId = 'golden' | 'waning' | 'decline' | 'recovering';

export interface AgeDef {
  id: AgeId;
  name: string;
  icon: string;
  says: string;
  /** Added to cultivation's bonuses. */
  cultivationPct: number;
  /** The gap between invasions, multiplied. */
  invasionGap: number;
  /** The share of invasions that are demons rather than beasts. */
  demonShare: number;
  /** Taxes, multiplied (your town and a throne's). */
  taxMult: number;
  /** The gap between pretenders to a throne, multiplied. */
  pretenderGap: number;
}

/** An age lasts four eras (data/eras.ts): twelve years, twelve real days. */
export const AGE_ERAS = 4;

export const AGES: AgeDef[] = [
  { id: 'golden', name: 'A Golden Age', icon: '🌞', says: 'The sects are at peace, the roads are safe and the granaries full. Cultivation comes easier, and the demons keep to the dark.', cultivationPct: 5, invasionGap: 1.5, demonShare: 0.3, taxMult: 1.25, pretenderGap: 1.5 },
  { id: 'waning', name: 'The Age Waning', icon: '🌇', says: 'The good years are ending, and everyone can feel it. Nothing has gone wrong yet.', cultivationPct: 0, invasionGap: 1, demonShare: 0.5, taxMult: 1, pretenderGap: 1 },
  { id: 'decline', name: 'An Age of Decline', icon: '🌑', says: 'Qi thins, harvests fail and cultivators turn demonic for want of anything better. Invasions come more often, and more of them are demons; thrones change hands.', cultivationPct: -5, invasionGap: 0.7, demonShare: 0.75, taxMult: 0.75, pretenderGap: 0.5 },
  { id: 'recovering', name: 'The Age Recovering', icon: '🌄', says: 'The worst is over. People are planting again, and some of them are planting sects.', cultivationPct: 2, invasionGap: 1, demonShare: 0.5, taxMult: 1, pretenderGap: 1 },
];

// ── Mortal kingdoms ──────────────────────────────────────

export interface KingdomDef {
  id: string;
  name: string;
  /** The lands it rules (data/map.ts ids); the first with a town is its capital. */
  lands: string[];
  capital: string;
  /** Realm you must have reached before its court will kneel. */
  realm: number;
  /** Whoever sits the throne now, until you do. */
  ruler: string;
}

export const KINGDOMS: KingdomDef[] = [
  { id: 'qinghe', name: 'The Kingdom of Qinghe', lands: ['azureFoothills', 'willowmere', 'redDust', 'blackwindMarsh'], capital: 'redDust', realm: 3, ruler: 'King Wen the Cautious' },
  { id: 'beiyan', name: 'The Northern Yan', lands: ['frostpeak', 'kunlun', 'cloudpiercer'], capital: 'kunlun', realm: 4, ruler: 'the Iron Queen of Yan' },
  { id: 'nanling', name: 'The Southern Ling', lands: ['venomJungle', 'southernWilds', 'thousandIsles', 'leviathanCoast'], capital: 'thousandIsles', realm: 4, ruler: 'the boy-king Ling Shao and his regent' },
  { id: 'xisha', name: 'The Western Sands', lands: ['emberWastes', 'mirageSands', 'fallenBattlefield', 'soulValley', 'ghostlightFens'], capital: 'mirageSands', realm: 5, ruler: 'the Sand Khan' },
];

/** Taking a throne: a crown's price, in kills of your realm, and its guard, you this many times over. */
export const CORONATION_KILLS = 100;
export const THRONE_GUARD = 1.1;
/** A throne pays this many kills a day: of its capital, or of your realm when that is worth more. */
export const THRONE_TAX_KILLS = 8;
/** A pretender rises every so many days, gives you this many to answer, and is you this many times over. */
export const PRETENDER_EVERY_DAYS: [number, number] = [30, 60];
export const PRETENDER_ANSWER_DAYS = 15;
export const PRETENDER_STRENGTH = 1.15;
export const THRONE_FIGHT_SEC = 300;

// ── A town of your own ───────────────────────────────────

/** Thirty levels in five tiers, a town to a world (docs/CITY-EXPANSION-PLAN.md; Adorian, 2026-12-03). */
export const OWN_TOWN_MAX = 30;
/** Founding and each level after, in kills of your realm: this times the level squared. */
export const OWN_TOWN_COST_KILLS = 30;
/** Taxes a day, in kills of your realm: this times its level. */
export const OWN_TOWN_TAX_KILLS = 0.5;
/** Taxes are gathered for at most this many days you were away. */
export const OWN_TOWN_TAX_DAYS_MAX = 90;
export const OWN_TOWN_NAMES = [
  'a hamlet', 'a village', 'a market village', 'a small town', 'a town', 'a walled town', 'a busy town', 'a market town', 'a great market town', 'a town outgrowing its walls',
  'a small city', 'a city', 'a great city', 'a city-state', 'a city that rules its province',
  'a small kingdom', 'a kingdom', 'a rising kingdom', 'a great kingdom', 'a kingdom of many cities',
  'a young empire', 'an empire', 'a wide empire', 'a great empire', 'an empire without rivals',
  'a small world', 'a world', 'a world of many lands', 'a great world', 'a world of your own',
];

export interface TownTierDef {
  id: 'town' | 'city' | 'kingdom' | 'empire' | 'world';
  name: string;
  /** Its first level; the gate below is asked only there. */
  from: number;
  /** The realm it opens at, and how many Daos must stand at what level. */
  realm: number;
  daos: number;
  daoLevel: number;
  /** Times the taxes of a town. */
  taxMult: number;
  /** What it adds to your totals, kept by every tier above it. */
  modifiers: Modifier[];
  gives: string;
}

export const TOWN_TIERS: TownTierDef[] = [
  { id: 'town', name: 'Town', from: 1, realm: 0, daos: 0, daoLevel: 0, taxMult: 1, modifiers: [], gives: '' },
  { id: 'city', name: 'City', from: 11, realm: 5, daos: 1, daoLevel: 3, taxMult: 1.25, modifiers: [{ key: 'skillXpPct', value: 5 }], gives: 'its markets and schools' },
  { id: 'kingdom', name: 'Kingdom', from: 16, realm: 8, daos: 2, daoLevel: 5, taxMult: 1.5, modifiers: [{ key: 'attackPct', value: 5 }], gives: 'its levies' },
  { id: 'empire', name: 'Empire', from: 21, realm: 11, daos: 3, daoLevel: 7, taxMult: 2, modifiers: [{ key: 'lootChancePct', value: 10 }], gives: 'its tribute' },
  { id: 'world', name: 'A world', from: 26, realm: 15, daos: 1, daoLevel: 9, taxMult: 2.5, modifiers: [{ key: 'cultivationPct', value: 10 }, { key: 'insightPct', value: 5 }], gives: 'a world of your own' },
];

// ── The inner world ──────────────────────────────────────

/** From True Immortal (realm 11) a world opens inside you. */
export const INNER_WORLD_REALM = 11;
export const INNER_LAND_MAX = 10;
/** Raising a land: this many kills of your realm times the next level squared. */
export const INNER_COST_KILLS = 40;
/** Each land feeds the next in the generating cycle: this share of its level. */
export const INNER_FLOW = 0.5;

export type PhaseId = Extract<BaseElement, 'wood' | 'fire' | 'earth' | 'metal' | 'water'>;

export const PHASES: { id: PhaseId; land: string; icon: string; /** Generated by. */ from: PhaseId; key: ModifierKey; per: number; does: string }[] = [
  { id: 'wood', land: 'The Green Reach', icon: '🌳', from: 'water', key: 'gatherYieldPct', per: 2, does: 'more from gathering' },
  { id: 'fire', land: 'The Ember Steppe', icon: '🔥', from: 'wood', key: 'attackPct', per: 2, does: 'attack' },
  { id: 'earth', land: 'The Yellow Heart', icon: '⛰️', from: 'fire', key: 'maxHpPct', per: 2, does: 'vitality' },
  { id: 'metal', land: 'The White Ridges', icon: '⚔️', from: 'earth', key: 'attackSpeedPct', per: 1, does: 'attack speed' },
  { id: 'water', land: 'The Black Deep', icon: '🌊', from: 'metal', key: 'cultivationPct', per: 2, does: 'cultivation' },
];

/** All five within one level of each other: harmony, this much more Dao insight per level of the lowest. */
export const HARMONY_INSIGHT_PER = 2;
