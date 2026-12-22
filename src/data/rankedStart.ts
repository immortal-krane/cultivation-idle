// Ranked Ascent's start: the same hard fate for every season cultivator (players' asks, 2026-12-05).
//
// A season is a race, and a roll at birth decided much of it before anyone had played: a Heavenly
// Root reaches Spirit Severing in about 31 hours where a Pseudo Root takes 82
// (docs/FAIRNESS_REPORT.md). Players asked for one start, and a hard one: all five elements at low
// purity, the lowest fortune and an ordinary body. That is the slowest root the reports measure (a Pseudo
// Root of purity 30 reaches Spirit Severing in about 113 hours), so it is the season's difficulty
// too: nothing is added on top. Only the name, who you are and the martial path are chosen.

import type { CarryPerk } from './carry';
import type { BaseElement, RootGrade } from './types';

export const SEASON_PURITY = 30;
/** The lowest fortune the game has: a birth's fortune is 1 to 100 (systems/character.ts). */
export const SEASON_FORTUNE = 1;
export const SEASON_BODY = 'ordinaryBody';
const ELEMENTS: BaseElement[] = ['metal', 'wood', 'water', 'fire', 'earth'];

/** The one fate every season cultivator is born with. */
export function seasonStart(): { root: { grade: RootGrade; elements: { element: BaseElement; purity: number }[] }; physique: string; luck: number } {
  return {
    root: { grade: 'pseudo', elements: ELEMENTS.map((element) => ({ element, purity: SEASON_PURITY })) },
    physique: SEASON_BODY,
    luck: SEASON_FORTUNE,
  };
}

// The season's wheel (players' asks, 2026-12-05; docs/SEASON_REBIRTH_REPORT.md and _LONG_REPORT.md). A
// season cultivator may end a life and be born again with the same fate, but only from Nascent Soul on,
// and only from deeper than any earlier life went: ending lives at Core Formation over and over was a
// quarter faster than one life, and these rules leave no rebirth faster than pushing on. Dying of old
// age still turns the wheel, wherever it comes.

/** The first realm a season life may be ended from by choice: Nascent Soul. */
export const SEASON_REBIRTH_REALM = 4;
/** Perks that change the fate at birth, closed to a season cultivator (and the fortune branch they open with them). */
export const SEASON_BARRED_PERKS = ['innateLuck', 'rootRerolls', 'rootPurity', 'physiqueChance'];
/**
 * The carried perks (data/carry.ts), closed to a season cultivator too (owner, 2026-12-05): what they
 * carry is chosen with commands the season's server never replays (engine/rankedAscent.ts).
 */
export const SEASON_CLOSED_CARRY: CarryPerk[] = ['wallRemembers', 'unfinishedVerse', 'familiarOpponent', 'mastersMargin', 'unpaidKindness', 'discipleRemembers'];

/**
 * Perks that only matter through a command a season's server never replays (engine/rankedAscent.ts,
 * SEASON_CLOSED): Master and Apprentice (setApprentice), Sealed Breath (holdBreath, resumeBreath),
 * Dao in the Workshop (bindWorkshop) and A Third Answer (setRiddleAuto). Closed so no points are wasted.
 */
export const SEASON_CLOSED_PERKS = ['masterApprentice', 'sealedBreath', 'daoWorkshop', 'thirdAnswer'];

/**
 * How well a hand does in a season, whoever's it is: a storm stepped out of, a guard in a body trial, a
 * breakthrough scene, a batch worked at its station, the boat race, a story's craft. The season's server
 * cannot see a hand at work, only be told of it, so a page could say every one was perfect. In a race
 * that must be worth nothing, so doing it by hand counts as a good hand for everyone (2026-12-22).
 * Outside a season how well you do still counts.
 */
export const SEASON_HAND = 0.8;

/**
 * Each epoch of a season forms in 12 real hours, the first universe's and the second's alike
 * (hentaiko, 2026-12-05). At the regular 60 hours and more, the first to reach Dao Ancestor decided
 * the season, since nobody could shape epochs faster. Regular play keeps its hours (data/universe.ts).
 */
export const SEASON_EPOCH_HOURS = 12;
