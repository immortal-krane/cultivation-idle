import type { GameState } from '../engine/state';
import type { Modifier, RootGrade } from './types';

// Clans, families and companies (roadmap stage 11; deviantMAC asked for clans, families and a
// trading company, and for the towns the sects hold to be won). The owner chose a bloodline: the
// family is the children you raise with your Dao companion, the clan is what they grow up into, and
// the trading house and the towns are what a clan does in the world. Run in systems/clan.ts.
//
// A year of the world is a real day (data/time.ts), so a child born today is grown in a little over
// two weeks: long enough to watch, short enough to see.

// ── Children ─────────────────────────────────────────────

/** Bond level with your Dao companion before you raise a child together. */
export const CHILD_BOND_LEVEL = 3;
/** In-game months from the decision to the child in your arms. */
export const CHILD_MONTHS = 10;
/** In-game years between one child and the next, and how many a family holds. */
export const CHILD_YEARS_APART = 2;
export const MAX_CHILDREN = 6;
/** The age a child starts to cultivate, and the age they are grown and take a clan duty. */
export const CULTIVATE_AGE = 6;
export const GROWN_AGE = 16;
/** Realms a year of their own cultivation is worth, by root (times the root's own speed). */
export const CHILD_REALMS_PER_YEAR = 0.22;
/** A grown child at their cultivation goes half again as fast. */
export const CULTIVATING_DUTY_MULT = 1.5;
/** A lesson from you, once a day: this share of a realm, times their root's speed. */
export const CHILD_LESSON = 0.04;
/** Closeness from a lesson, and from an afternoon together. */
export const CHILD_LESSON_CLOSENESS = 4;
export const CHILD_TIME_CLOSENESS = 6;

/** How a child's root is drawn from their parents': each parent's grade counts, then luck. */
export const ROOT_ORDER: RootGrade[] = ['pseudo', 'mixed', 'human', 'earth', 'variant', 'heavenly'];

/** A child's duty once grown. */
export type ChildDuty = 'cultivate' | 'guard' | 'escort' | 'overseer';

export const DUTY_NAMES: Record<ChildDuty, string> = {
  cultivate: 'Cultivating',
  guard: 'Guarding a town',
  escort: 'Riding with a caravan',
  overseer: 'Running the trading house',
};

// ── The clan ─────────────────────────────────────────────

/** Founding a clan: a seat in a town, in stone wagers of your realm. */
export const CLAN_FOUND_WAGERS = 1;
/** Moving the seat to another town. */
export const CLAN_MOVE_WAGERS = 0.5;

/** Prestige: from each child's realm, each town held and each caravan come home. */
export const PRESTIGE_PER_CHILD_REALM = 4;
export const PRESTIGE_PER_TOWN = 25;
export const PRESTIGE_PER_CARAVAN = 1;
export const CARAVAN_PRESTIGE_CAP = 60;

/** The clan's prestige. Here rather than in systems/clan.ts so the achievements can read it without a loop. */
export function clanPrestige(state: GameState): number {
  const realms = state.clan.children.reduce((sum, c) => sum + c.realm, 0);
  return Math.round(
    realms * PRESTIGE_PER_CHILD_REALM + state.clan.towns.length * PRESTIGE_PER_TOWN + Math.min(CARAVAN_PRESTIGE_CAP, state.clan.caravansHome * PRESTIGE_PER_CARAVAN),
  );
}

/** What the clan's standing gives its head, by prestige. */
export const CLAN_TIERS: { prestige: number; name: string; modifiers: Modifier[] }[] = [
  { prestige: 0, name: 'A household', modifiers: [] },
  { prestige: 20, name: 'A family of note', modifiers: [{ key: 'luckFlat', value: 1 }] },
  { prestige: 60, name: 'A known clan', modifiers: [{ key: 'luckFlat', value: 2 }, { key: 'gatherYieldPct', value: 5 }] },
  { prestige: 120, name: 'A great clan', modifiers: [{ key: 'luckFlat', value: 3 }, { key: 'gatherYieldPct', value: 8 }, { key: 'cultivationPct', value: 3 }] },
  { prestige: 200, name: 'A clan of the age', modifiers: [{ key: 'luckFlat', value: 4 }, { key: 'gatherYieldPct', value: 12 }, { key: 'cultivationPct', value: 6 }] },
];

// ── The trading house ────────────────────────────────────

/** Caravans the house runs at once: one, and one more for each town the clan holds, to four. */
export const CARAVANS_BASE = 1;
export const CARAVANS_MAX = 4;
/** What a caravan carries, in stone wagers of your realm, by the size you send. */
export const CARAVAN_SIZES = [
  { id: 'small', name: 'A few carts', wagers: 0.25 },
  { id: 'train', name: 'A full train', wagers: 0.5 },
  { id: 'great', name: 'A great caravan', wagers: 1 },
] as const;
export type CaravanSize = (typeof CARAVAN_SIZES)[number]['id'];
/** In-game days a road takes a caravan each way. */
export const CARAVAN_DAYS_PER_ROAD = 3;
/** Profit for each road between home and the market, and the extra into a city. */
export const CARAVAN_PROFIT_PER_ROAD = 0.06;
export const CARAVAN_CITY_BONUS = 0.08;
/** Into or out of a town the clan holds, the house's own people meet it. */
export const CARAVAN_HELD_BONUS = 0.1;
/** Chance of bandits for each point of danger on the road in, and what an escort does to it. */
export const BANDIT_CHANCE_PER_DANGER = 0.05;
export const ESCORT_BANDIT_MULT = 0.35;
/** Bandits who catch a caravan take this share of what it carries. */
export const BANDIT_TAKE = 0.5;

// ── Towns from the sects ─────────────────────────────────

/**
 * A town's garrison, in realms from you: a gate guard a little behind, a captain level with you and
 * a commander past you. A prepared cultivator alone takes a town about one try in five; with three
 * grown children at their side, a little over half (measured 2026-10-30, 120 tries each, realms 2 to 6).
 */
export const GARRISON_GUARD_EDGE = -0.2;
export const GARRISON_CAPTAIN_EDGE = 0;
export const GARRISON_COMMANDER_EDGE = 0.25;
/** Each grown child fighting at your side, as a share of your strength. */
export const FAMILY_AT_SIDE = 0.05;
/** A held town's tribute a day, in stone wagers of your realm, by its size. */
export const TOWN_TRIBUTE: Record<'village' | 'town' | 'city', number> = { village: 0.02, town: 0.035, city: 0.05 };
/**
 * A town by purse, not only by war (O_foR_LiL_olD): bought for good, in wagers of your realm, half as
 * much again from a sect that holds its ground; or rented for a month, which pays its tribute and runs
 * a caravan, for a little more than the tribute comes to. Business, and no prestige in it.
 */
export const TOWN_BUY_WAGERS: Record<'village' | 'town' | 'city', number> = { village: 10, town: 20, city: 35 };
export const TOWN_BUY_SECT_MULT = 1.5;
export const TOWN_RENT_WAGERS: Record<'village' | 'town' | 'city', number> = { village: 1, town: 2, city: 3 };
/** Each month a sect may come for a town of theirs: how often, and how well the town holds. */
export const RETAKE_CHANCE = 0.25;
export const HOLD_BASE = 0.4;
export const HOLD_PER_GUARD = 0.25;
