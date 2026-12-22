// Set and collection goals: which set a count is out of, and what counts toward it (the Foundations
// audit, 8 Dec 2026). Each rule below was read from the engine, not guessed: where the count is kept
// and whether a rebirth clears it. No goal in the game asks for a whole set held at the same time;
// every one counts a member once it has ever been found, and most keep counting across lives.
import { FESTIVALS } from '../../data/festivals';
import { FISH } from '../../data/fishing';
import { HUNTING_GROUNDS } from '../../data/hunt';
import { LANDMARKS, SECRETS } from '../../data/explore';
import { RACES } from '../../data/races';
import { REACTIONS } from '../../data/moments';
import { ROUTES } from '../../data/routes';
import { SEASON_ORDER } from '../../data/time';
import { DAO_TRIALS } from '../../data/daoTrials';
import { HEAVENLY_COLLECTION, IMMORTAL_COLLECTION } from '../../data/treasures';
import { REGION_MAP } from '../../data/map';
import { NAMED_ROOTS } from '../../data/namedRoots';
import type { GameState } from '../state';
import { owns } from './imprints';

/**
 * How a collection counts its members.
 * - `everLives`: found once in any life counts, and stays counted through rebirth.
 * - `everLife`: found once in this life counts; a new life starts the count again.
 * - `heldAtOnce`: every member must be in hand together (no goal uses it today; kept so the words exist if one does).
 */
export type SetHold = 'everLives' | 'everLife' | 'heldAtOnce';

export interface SetRule {
  /** The set the denominator counts, in a player's words, without the number (e.g. "treasures of the Heavenly Ranking"). */
  set: string;
  /** How a member is gained, as a verb phrase ("held at least once", "caught"). */
  gained: string;
  hold: SetHold;
  /** A short extra note, said after the rule. */
  note?: string;
}

/** Whether Incense Across Lifetimes keeps landmarks and secrets found in earlier lives (systems/legacyPassive.ts, keepPlaces). */
const placesKept = (s: GameState) => owns(s, 'incenseAcrossLifetimes');

/** A landmark or secret goal: this life's finds, or every life's with the perk. */
function placeRule(set: string, s: GameState): SetRule {
  return placesKept(s)
    ? { set, gained: 'found', hold: 'everLives', note: 'Incense Across Lifetimes keeps them' }
    : { set, gained: 'found', hold: 'everLife', note: 'Incense Across Lifetimes would keep them' };
}

/** The achievements that collect a set, by id: the rule for each, read from data/achievements.ts and the systems behind it. */
const ACHIEVEMENT_SET_RULES: Record<string, (s: GameState) => SetRule> = {
  // legacy.heavenlyTreasures: added when a treasure is held, never taken away.
  treasuresUnderHeaven: () => ({ set: 'treasures of the Heavenly Ranking', gained: 'held at least once', hold: 'everLives' }),
  // legacy.immortalTreasures, and any held right now (data/treasures.ts, immortalHeldIds).
  treasuresUnderImmortal: () => ({ set: 'treasures of the Immortal Ranking', gained: 'held at least once', hold: 'everLives' }),
  twentyFound: () => ({ set: 'Heavenly Ranking treasures that can be found, ranks 5 to 24', gained: 'held at least once', hold: 'everLives' }),
  // legacy.routes.done.
  threeRoads: () => ({ set: 'Routes', gained: 'finished', hold: 'everLives' }),
  // legacy.daoTrials.
  fourTrials: () => ({ set: 'Dao Trials', gained: 'passed', hold: 'everLives' }),
  // fights.reactions: kept through rebirth (systems/legacy.ts, rebirthState).
  elementsTalk: () => ({ set: 'reactions between the elements', gained: 'seen in a fight', hold: 'everLives' }),
  // The caught_<fish> stat: stats outlive a life.
  fishBook: () => ({ set: 'kinds of fish', gained: 'caught', hold: 'everLives' }),
  // The raceFound_<race> stat (systems/races.ts).
  manyForms: () => ({ set: 'races found in the world, not chosen at birth', gained: 'met', hold: 'everLives' }),
  // The hunted_<king> stat.
  everyThrone: () => ({ set: 'kings of the hunting grounds', gained: 'brought down by hand', hold: 'everLives' }),
  // walk.landmarks and walk.secrets: cleared by rebirth unless the perk keeps them.
  everyRoad: (s) => placeRule('landmarks', s),
  nothingHidden: (s) => placeRule('secrets', s),
  // festivals.keepsakes: added when a guardian falls, never removed (selling the keepsake keeps it); cleared by rebirth.
  everyFestival: () => ({ set: 'festival keepsakes', gained: 'won', hold: 'everLife', note: 'selling one does not undo it' }),
  // codex.items: kept through rebirth; a grade counts as its base item.
  codex100: () => ({ set: 'items in the Codex', gained: 'obtained', hold: 'everLives', note: 'a better grade counts as its base item' }),
  // map.visited this life and legacy.marks.regions from every life before (systems/legacyPassive.ts, keepPlaces).
  everyShore: () => ({ set: 'regions of the map', gained: 'set foot in', hold: 'everLives' }),
  // legacy.rootsFound: added when a named root's deed is done, never taken away.
  atlasOfRoots: () => ({ set: 'named roots', gained: 'found', hold: 'everLives' }),
  // abode.rooms: a room's level is kept while the abode stands; a new life builds again.
  craftsmansEstate: () => ({ set: 'crafting rooms of your abode', gained: 'raised to its top level', hold: 'everLife' }),
  // The handHarvest_<season> stat (Game.harvest): stats outlive a life.
  ringOfSeasons: () => ({ set: 'seasons', gained: 'harvested in by hand', hold: 'everLives' }),
  codex250: () => ({ set: 'items in the Codex', gained: 'obtained', hold: 'everLives', note: 'a better grade counts as its base item' }),
};

/** Each set's full size, for the words "of the 24 …" where the goal's target is smaller than the set (the Codex goals). */
const SET_SIZE: Record<string, () => number> = {
  treasuresUnderHeaven: () => HEAVENLY_COLLECTION.length,
  treasuresUnderImmortal: () => IMMORTAL_COLLECTION.length,
  twentyFound: () => HEAVENLY_COLLECTION.length - 4,
  threeRoads: () => ROUTES.length,
  fourTrials: () => DAO_TRIALS.length,
  elementsTalk: () => REACTIONS.length,
  fishBook: () => FISH.length,
  manyForms: () => RACES.filter((r) => r.find).length,
  everyThrone: () => HUNTING_GROUNDS.filter((g) => g.king).length,
  everyRoad: () => LANDMARKS.length,
  nothingHidden: () => SECRETS.length,
  everyFestival: () => FESTIVALS.length,
  everyShore: () => REGION_MAP.length,
  atlasOfRoots: () => NAMED_ROOTS.length,
  craftsmansEstate: () => 4,
  ringOfSeasons: () => SEASON_ORDER.length,
};

/** The set rule of an achievement, or null for one that is not a collection. */
export function achievementSetRule(s: GameState, id: string): SetRule | null {
  return ACHIEVEMENT_SET_RULES[id]?.(s) ?? null;
}

/** The rule's own clause: "held at least once in any life counts, not all at once". */
export function setHoldText(rule: SetRule): string {
  const once = rule.gained.endsWith('once') ? rule.gained : `${rule.gained} once`;
  const clause =
    rule.hold === 'heldAtOnce'
      ? 'all must be held at the same time'
      : rule.hold === 'everLives'
        ? `${once}, in any life, counts`
        : `${once} this life counts; a new life starts again`;
  return rule.note ? `${clause} (${rule.note})` : clause;
}

/**
 * The whole line under a collection goal: "Out of the 24 treasures of the Heavenly Ranking. Held at least
 * once, in any life, counts." For a goal smaller than its set (collect 100 Codex items) the set is named
 * without a number.
 */
export function setRuleLine(s: GameState, id: string, value: number, target: number): string | null {
  const rule = achievementSetRule(s, id);
  if (!rule) return null;
  const size = SET_SIZE[id]?.();
  // The card already shows the count (8 / 24), so the line names only the set it is out of.
  void value;
  const of = size === target ? `Out of the ${target} ${rule.set}` : `Out of ${target} ${rule.set}`;
  const hold = setHoldText(rule);
  return `${of}. ${hold[0].toUpperCase()}${hold.slice(1)}.`;
}

/** Titles: the set is every deed that carries one, and an earned deed is kept by legacy.achievements for every life. */
export const TITLE_SET_RULE = 'Out of every deed that carries a title; one earned is yours in every life after.';

/** The Codex tabs: what each counts and how (systems/codex.ts, codexCompletion; the codex outlives a life). */
const CODEX_TAB_RULES: Record<'items' | 'monsters' | 'techniques' | 'beasts', SetRule> = {
  items: { set: 'items in the world', gained: 'obtained', hold: 'everLives', note: 'a better grade counts as its base item' },
  monsters: { set: 'monsters', gained: 'slain', hold: 'everLives' },
  techniques: { set: 'arts', gained: 'learned', hold: 'everLives' },
  beasts: { set: 'kinds of spirit beast', gained: 'hatched', hold: 'everLives' },
};

/** "120 of the 318 items in the world. Obtained once, in any life, counts (...)." for a Codex tab. */
export function codexTabRuleLine(tab: keyof typeof CODEX_TAB_RULES, found: number, total: number): string {
  const rule = CODEX_TAB_RULES[tab];
  const hold = setHoldText(rule);
  return `${found} of the ${total} ${rule.set}. ${hold[0].toUpperCase()}${hold.slice(1)}.`;
}
