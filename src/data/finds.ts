/**
 * Things to find (roadmap stage 57, Release 3; docs/STAGE-57-WORLD-PLAN.md): stone gambling in the
 * markets, hidden masters in the deep wilds, graves and a bloodline's sealed inheritance, reasons to
 * go down to the World Below, and more that one life hands the next. Our own names and numbers.
 */

// ── Stone gambling ───────────────────────────────────────

/** Rough stones on a market's table each day. */
export const ROUGH_STONES = 3;
/** A rough stone's price, in kills of the town's land, by size. */
export const ROUGH_SIZES = [
  { name: 'A fist-sized rough stone', kills: 8 },
  { name: 'A rough stone the size of a head', kills: 16 },
  { name: 'A rough boulder two men carried in', kills: 32 },
] as const;

export type CutId = 'dull' | 'chips' | 'jade' | 'fine' | 'heart';

/**
 * What a cut finds, and how often. Bought blind it pays back a little less than it costs (0.97);
 * a cultivator who can see inside buys only what glints.
 */
export const CUTS: { id: CutId; weight: number; mult: number; seen: string; found: string }[] = [
  { id: 'dull', weight: 45, mult: 0, seen: 'Dull all the way through', found: 'Rock, all the way through. The crowd laughs, kindly.' },
  { id: 'chips', weight: 30, mult: 0.6, seen: 'Dull, with a few flecks', found: 'A few chips of spirit jade, worth less than you paid.' },
  { id: 'jade', weight: 17, mult: 1.8, seen: 'A glint deep inside', found: 'A seam of spirit jade. The crowd murmurs.' },
  { id: 'fine', weight: 6, mult: 4, seen: 'It hums under your sense', found: 'Fine jade, green as a pool. Someone offers to buy it off you before you have stood up.' },
  { id: 'heart', weight: 2, mult: 12, seen: 'It sings', found: 'A stone heart: a knot of pure qi grown in the rock for ten thousand years. The street goes silent.' },
];

/** Looking inside wants a sense this much above the land's own (SENSE_PER_REALM a realm of the land, plus this). */
export const LOOK_SENSE_EXTRA = 60;

// ── Hidden masters ───────────────────────────────────────

export interface HiddenMasterDef {
  regionId: string;
  name: string;
  /** Where they sit, said when you find them. */
  sits: string;
  /** What they say when you wait on them. */
  words: string;
}

/** Waiting on a master: a game year (a real day) in their land, without leaving it. */
export const MASTER_WAIT_DAYS = 360;
/** A master in a challenge is you, this many times over (systems/finds.ts, mirror). */
export const MASTER_AHEAD = 1.3;
/** Beaten, they will not see you again for a season. */
export const MASTER_REFUSE_DAYS = 90;
export const MASTER_FIGHT_SEC = 300;

export const HIDDEN_MASTERS: HiddenMasterDef[] = [
  { regionId: 'leviathanCoast', name: 'The Woman Who Fishes Without a Line', sits: 'on a rock the tide never covers', words: 'You may sit. Do not talk. The sea is talking.' },
  { regionId: 'venomJungle', name: 'Old Hundred Poisons', sits: 'in a hut built on stilts above the worst of the swamp', words: 'Everything here wants to kill you. Stay long enough and you will learn why it does not.' },
  { regionId: 'fallenBattlefield', name: 'The Gravedigger General', sits: 'among the graves he has dug for a thousand years', words: 'I bury the ones who would not stop. Help me dig, and I will show you how to stop.' },
  { regionId: 'thousandIsles', name: 'The Ferryman’s Grandmother', sits: 'on the one island with no name', words: 'Everyone comes for the teaching. Nobody comes for the tea. Stay for the tea.' },
  { regionId: 'cloudpiercer', name: 'The Man on the Last Step', sits: 'one step below the summit, where he has sat since before the stair was cut', words: 'I never went up the last step. Wait with me, and you will see why.' },
  { regionId: 'southernWilds', name: 'The Root Sage', sits: 'inside the eldest tree, which grew round him', words: 'Trees teach slowly. You are not a tree, but you can try.' },
];

// ── Graves and the bloodline's seal ──────────────────────

/** A life's grave keeps this share of its spirit stones, and of its two most valuable stacks. */
export const GRAVE_STONES_SHARE = 0.1;
export const GRAVE_ITEM_SHARE = 0.25;
export const GRAVE_ITEMS = 2;
/** At most this many graves wait; the oldest are lost to the grass. */
export const GRAVES_KEPT = 10;
/** A clan may seal at most this share of what you hold for the next life of its blood, once a life. */
export const SEAL_MAX_SHARE = 0.5;

// ── The World Below ──────────────────────────────────────

/** The Ghost Market: lots a day, the last one contested. */
export const GHOST_LOTS = 4;
export const GHOST_PRICE_MULT = 3;
/** The contested lot is this much cheaper, and its rival bidder waits outside, you this many times over. */
export const CONTESTED_PRICE = 0.5;
export const CONTESTED_AHEAD = 1.05;
/** The Arena of the Drowned: once a board week, rounds against rising foes, you at 0.8 times in the first and 1.2 in the last. */
export const ARENA_ROUNDS = 5;
export const ARENA_STEP = 0.1;
export const ARENA_FIRST = 0.8;
/** A won round pays this many of its land's kills, times the round. */
export const ARENA_PAY_KILLS = 10;
export const ARENA_FIGHT_SEC = 300;

// ── What one life hands the next ─────────────────────────

/** A sect you reached this rank in remembers you in the next life. */
export const SECT_REMEMBERS_RANK = 2;
/** When you join it again: this share of what you gave it before, as contribution. */
export const SECT_REMEMBERED_SHARE = 0.2;
