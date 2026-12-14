import { ACHIEVEMENTS } from './achievements';
import { REALMS } from './realms';

// The Heavenly Ranking (roadmap stage 9, the first of two releases): real players, on boards
// shared between them, and a duel against any of them, fought by the build they last published.
// The owner's rules (2026-10-30): nobody is on it until they choose to be, shown by their
// cultivator's name and never their email; the database refuses impossible numbers; and the owner
// can hide anyone from the dashboard. Stored in Supabase (supabase/migrations/005_heavenly_ranking.sql),
// published by platform/heavenlyRanking.ts, fought by engine/systems/heavenlyRanking.ts.

export type BoardId = 'realm' | 'power' | 'kills' | 'achievements' | 'wealth' | 'eternity' | 'crafted' | 'feared' | 'young';

/** `deeds`: read from the columns migration 033 adds (empty until it is run). `young`: only those this young in this life. */
export const BOARDS: { id: BoardId; name: string; column: string; says: string; deeds?: true; young?: true }[] = [
  { id: 'realm', name: 'Realm', column: 'standing', says: 'The highest cultivation, then the highest combat power.' },
  { id: 'power', name: 'Combat Power', column: 'power', says: 'The strongest in a fight, by the number rivals and beasts are held against.' },
  { id: 'kills', name: 'Beasts Slain', column: 'kills', says: 'Every monster brought down, idle or by hand.' },
  { id: 'achievements', name: 'Achievements', column: 'achievements', says: 'Achievements earned, across every life.' },
  { id: 'wealth', name: 'Wealth', column: 'wealth', says: 'Spirit stones held.' },
  { id: 'eternity', name: 'Endless Ladder', column: 'eternity', says: 'The highest rung of True Eternity’s ladder. It has no top.' },
  // More boards (roadmap stage 52): the craftsman, the young and the feared.
  { id: 'crafted', name: 'Master Crafters', column: 'crafted', says: 'Works made at every craft, across every life.', deeds: true },
  { id: 'feared', name: 'Most Feared', column: 'feared', says: 'Foes slain above your own realm, and the terrors of the lands.', deeds: true },
  { id: 'young', name: 'Young Talents', column: 'standing', says: 'The highest cultivation among those not yet a hundred years old in this life.', deeds: true, young: true },
];

/** Young Talents: this life's age, in years, at or under which a cultivator is counted. */
export const YOUNG_MAX_YEARS = 100;

/**
 * The realms the ranking is split into (ElOP: mortal, heavenly, immortal and beyond), so a cultivator
 * duels and is ranked among their own and not among those a world above them. Each board can still
 * be looked at whole.
 */
export type RankingTierId = 'mortal' | 'heavenly' | 'immortal' | 'beyond';

export const RANKING_TIERS: { id: RankingTierId; name: string; min: number; max: number }[] = [
  { id: 'mortal', name: 'Mortal', min: 0, max: 5 },
  { id: 'heavenly', name: 'Heavenly', min: 6, max: 8 },
  { id: 'immortal', name: 'Immortal', min: 9, max: 17 },
  { id: 'beyond', name: 'Beyond', min: 18, max: REALMS.length - 1 },
];

export function rankingTierOf(realm: number): (typeof RANKING_TIERS)[number] {
  return RANKING_TIERS.find((t) => realm >= t.min && realm <= t.max) ?? RANKING_TIERS[RANKING_TIERS.length - 1];
}

/** How many a board shows. */
export const BOARD_SIZE = 50;
/** How often a cultivator on the ranking publishes their standing while playing. */
export const PUBLISH_EVERY_MS = 5 * 60_000;
/** Longest name shown. */
export const RANKING_NAME_MAX = 24;

/**
 * The most combat power the database accepts at a realm: ten thousand times the plain middle of the
 * realm's own attack and vitality (a blow every 2.4 seconds). A prepared cultivator stands at three
 * to eleven times that (measured 2026-10-30, every realm, best common gear and the path at 60%); a
 * forged one claiming a million at Qi Refining is far outside it. It was a thousand times, and the
 * strongest real Dao Ancestors passed it (Max4 at 70.8 trillion against 62.5): the board showed them
 * all tied at the ceiling, and nobody could weigh them up or challenge them. Every bonus maxed at the
 * last realm (scripts/dev-save.test.ts) is under twice the old figure, so ten times leaves room for
 * every real build. Migration 009 holds the same numbers, and a test checks the two agree
 * (heavenlyRanking.test.ts).
 */
export const POWER_CEILING_MULT = 10_000;

/**
 * The top realms, Boundless Transcendent and up, have a hundred times more room than the rest.
 * True Eternity got it first: nobody leaves it, and by 2026-12-07 a third-life cultivator (Settra)
 * had passed 35.4 octillion (migration 041). By 2026-12-10 players passed the ceiling at Boundless
 * Transcendent too: two stood tied at 922.0Sx, one of them really at 3.0Sp. Migration 048 holds the
 * same numbers.
 */
export const TOP_REALM_CEILING_ROOM = 100;
export const TOP_CEILING_FROM = REALMS.findIndex((r) => r.id === 'boundlessTranscendent');

export function powerCeiling(realm: number): number {
  const r = Math.max(0, Math.min(REALMS.length - 1, realm));
  const st = REALMS[r].stats;
  const v = Math.sqrt((st.attack / 2.4) * st.hp) * POWER_CEILING_MULT * (r >= TOP_CEILING_FROM ? TOP_REALM_CEILING_ROOM : 1);
  // Three significant figures, so the migration can write the same number the game works out:
  // past Dao Ancestor they run beyond what a whole number holds exactly.
  const mag = Math.pow(10, Math.floor(Math.log10(v)) - 2);
  return Math.round(v / mag) * mag;
}

/**
 * The base of the wealth ceiling. It was 2e8 (migration 016), and real players passed it: a first-life
 * Golden Immortal held 271 quadrillion against 947 trillion (Aaru, Mostnongenericname, 2026-11-14).
 * Migration 018 made it 2e12 * 3.6^realm, and by the Immortal realms that pinned the board again: two
 * Immortal Kings both showed 122.7 quintillion, one of them holding 1.5 sextillion (2026-11-15). Since
 * migration 023 it is 2e16 and grows WEALTH_CEILING_GROWTH a realm, as a monster's purse does.
 */
export const WEALTH_CEILING_BASE = 2e16;
/** How much the ceiling grows from one realm to the next: about what a monster's purse grows (data/combat.ts). */
export const WEALTH_CEILING_GROWTH = 4.7;

/**
 * The most spirit stones a cultivator of this realm can show on the board. The database refuses more
 * (supabase/migrations/023_ranking_wealth_keeps_up.sql, 2e16 * 4.7^realm); this stays a hair under it,
 * so rounding can never make the game send a number it would refuse.
 */
export function wealthCeiling(realm: number): number {
  return Math.floor(WEALTH_CEILING_BASE * Math.pow(WEALTH_CEILING_GROWTH, Math.max(0, realm)) * 0.999);
}

/**
 * The most achievements a cultivator can hold in their `lives`-th life, standing at `realm`
 * (supabase/migrations/025_ranking_true_counts.sql, raised by 032 for the chaos achievements, holds the same, and a test checks they agree).
 * Some need lives (The Wheel Turns, Never Alone, Samsara: AchievementDef.needs), and in a first life
 * no realm above the one you stand at has been reached, since a realm never falls within a life.
 * Vrekar (2026-11-22) showed all 186 in a third life: two of those cannot be had before the fourth.
 */
export function achievementCeiling(realm: number, lives: number): number {
  return ACHIEVEMENTS.filter((d) => {
    const n = d.needs;
    if (!n) return true;
    if ((n.lives ?? 1) > lives) return false;
    return lives > 1 || realm >= (n.realm ?? 0);
  }).length;
}

/**
 * The most monsters a second of play can bring down: the database holds `kills` to this times the
 * seconds played (migration 025). The quickest the game allows is about one a second (a dungeon's
 * next foe comes a second after the last, data/dungeons.ts; a field's after one and a half), and the
 * hunt on foot and a raid at your gate can add to it, so twice that is a hard wall no real player
 * comes near: a strong cultivator farming a weak monster takes 5 to 40 a minute (docs/BALANCE_REPORT.md).
 */
export const KILLS_PER_PLAYED_SEC = 2;
/** Kills allowed before any play is counted (an old save's first minutes). */
export const KILLS_FREE = 1000;

export function killCeiling(playSec: number): number {
  return Math.floor(KILLS_FREE + KILLS_PER_PLAYED_SEC * Math.max(0, playSec));
}

/** The ceiling as the migration writes it: three figures and a power of ten, "1.23e21". */
export function ceilingLiteral(realm: number): string {
  const v = powerCeiling(realm);
  const e = Math.floor(Math.log10(v));
  return `${(v / Math.pow(10, e)).toFixed(2)}e${e}`;
}
