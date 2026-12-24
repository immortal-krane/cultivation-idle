// The crafts of the Steam world (docs/world-plan/TWO-LANDS-PLAN.md, S4 to S7 and section 9): what one can be shown by a potter, a
// bee keeper, a brewer, a weaver, a boat builder and a breeder; what is left somewhere to ripen; and the blessings. The staff is
// no craft here: Willow Staff Hall has its own six ranks (src/steam/schools).
//
// A rank is three DIFFERENT pieces, never thirty of the same, and no new bar: each craft counts for a profession the game has.
// What is done with this is engine/systems/steamCraft.ts, leftThere.ts and blessing.ts.
import type { SkillId } from './types';

export type CraftId = 'clay' | 'bees' | 'brewing' | 'bamboo' | 'boats' | 'beasts';
export const CRAFTS: Record<CraftId, { name: string; skill: SkillId }> = {
  clay: { name: 'Clay', skill: 'forging' },
  bees: { name: 'Bees', skill: 'cuisine' },
  brewing: { name: 'Brewing', skill: 'cuisine' },
  bamboo: { name: 'Bamboo', skill: 'woodcutting' },
  boats: { name: 'Boats and nets', skill: 'fishing' },
  beasts: { name: 'Beasts in the hand', skill: 'beastTaming' },
};
/** 0 is somebody nobody has shown anything. */
export const CRAFT_RANKS = ['Nobody yet', 'Helper', 'Apprentice', 'Hand', 'Trusted Hand'] as const;
export type CraftRank = 0 | 1 | 2 | 3 | 4;
export const PIECES_A_RANK = 3;

/** One thing to make or do. */
export interface Piece {
  /** For ever: it goes into the save. */
  id: string;
  name: string;
  /** Whose it is. A remedy belongs to no craft: whoever has been taught it can make it. */
  craft: CraftId | null;
  /** The profession it counts for, when that is not the craft's. */
  skill?: SkillId;
  /** The rank it wants: 1 Helper to 4 Trusted Hand. */
  rank: CraftRank;
  realm?: number;
  /** Nobody makes it before a place has taught it (Gain.recipe). */
  taught?: true;
  uses?: [itemId: string, qty: number][];
  makes?: [itemId: string, qty: number];
  /** It is not made in the hand: it comes out of a hive, a kiln or a jar (LEFT). */
  from?: LeftKind;
}
/** Something done and not made, as brushing a beast: a task or a page says when it is done. */
export const isDeed = (p: Piece): boolean => !p.makes && !p.uses && !p.from;

const of = (craft: CraftId) => (id: string, name: string, rank: CraftRank, more: Partial<Piece> = {}): Piece => ({ id: `${craft}.${id}`, name, craft, rank, ...more });
const clay = of('clay');
const bees = of('bees');
const brewing = of('brewing');
const bamboo = of('bamboo');
const boats = of('boats');
const beasts = of('beasts');

export const PIECES: Piece[] = [
  // Every pot goes through the kiln: it is thrown when it is put in, and made when it is taken out.
  clay('cups', 'Cups', 1, { from: 'kiln', uses: [['blue_clay', 1]], makes: ['furn_clayCups', 1] }),
  clay('bowlCracked', 'A blue bowl with a crack in it', 1, { from: 'kiln', uses: [['blue_clay', 2]], makes: ['furn_clayBowlCracked', 1] }),
  clay('bowlThumb', 'A blue bowl with a thumbprint', 1, { from: 'kiln', uses: [['blue_clay', 2]], makes: ['furn_clayBowlThumb', 1] }),
  clay('bowlWhole', 'A blue bowl', 1, { from: 'kiln', uses: [['blue_clay', 2]], makes: ['furn_clayBowlWhole', 1] }),
  clay('tiles', 'Roof tiles', 1, { from: 'kiln', uses: [['blue_clay', 1]], makes: ['roof_tile', 2] }),
  clay('medicineJar', 'A medicine jar', 1, { from: 'kiln', uses: [['blue_clay', 2]], makes: ['medicine_jar', 1] }),
  clay('wineJar', 'A wine jar', 2, { from: 'kiln', uses: [['blue_clay', 3]], makes: ['wine_jar', 1] }),
  clay('vase', 'A vase', 2, { from: 'kiln', uses: [['blue_clay', 2]], makes: ['furn_clayVase', 1] }),
  clay('lamp', 'An oil lamp', 2, { from: 'kiln', uses: [['blue_clay', 1], ['beeswax', 1]], makes: ['furn_clayLamp', 1] }),
  clay('spiritJar', 'A jar of humming clay', 3, { from: 'kiln', realm: 3, uses: [['spirit_clay', 2], ['blue_clay', 1]], makes: ['spirit_clay_jar', 1] }),

  bees('pale', 'Pale honey', 1, { from: 'hive' }),
  bees('clear', 'Clear honey', 1, { from: 'hive' }),
  bees('dark', 'Dark honey', 1, { from: 'hive' }),
  bees('seal', 'Wax jar seals', 1, { uses: [['beeswax', 1]], makes: ['jar_seal', 2] }),
  bees('cake', 'Honey cakes', 1, { uses: [['pale_honey', 1], ['spirit_rice', 1]], makes: ['honey_cake', 2] }),
  bees('rice', 'Honeyed rice', 2, { uses: [['pale_honey', 1], ['spirit_rice', 2]], makes: ['honeyed_rice', 1] }),
  bees('candle', 'Wax candles', 2, { uses: [['beeswax', 2]], makes: ['furn_waxCandle', 1] }),
  bees('salve', 'Honey salve', 2, { skill: 'alchemy', uses: [['clear_honey', 1], ['spirit_grass', 1], ['medicine_jar', 1]], makes: ['honey_salve', 2] }),
  bees('swarm', 'A wild swarm brought home', 3),

  brewing('yeast', 'A yeast cake', 1, { uses: [['spirit_rice', 1]], makes: ['wine_yeast', 1] }),
  brewing('mash', 'A mash trodden', 1),
  brewing('vinegar', 'Rice vinegar', 1, { uses: [['spirit_rice', 2]], makes: ['rice_vinegar', 2] }),
  brewing('plum', 'Plum wine', 1, { from: 'jar', uses: [['mountain_plum', 2]] }),
  brewing('honey', 'Honey wine', 1, { from: 'jar', uses: [['pale_honey', 1]] }),
  brewing('lees', 'Beast feed from the lees', 2, { uses: [['spirit_rice', 1], ['spirit_grass', 1]], makes: ['beast_feed', 1] }),
  brewing('lotus', 'Lotus wine', 2, { from: 'jar', uses: [['dew_lotus', 1]] }),
  brewing('pine', 'Pine wine', 2, { from: 'jar', uses: [['pine_resin', 2]] }),
  // Written down when a jar of three years or more is opened, whatever is in it.
  brewing('old', 'A wine three years old', 1, { from: 'jar' }),

  bamboo('splints', 'Cane split clean', 1),
  bamboo('basket', 'A basket', 1, { uses: [['thin_cane', 2]], makes: ['furn_caneBasket', 1] }),
  bamboo('mat', 'A mat', 1, { uses: [['lake_reed', 2], ['thin_cane', 1]], makes: ['furn_caneMat', 1] }),
  bamboo('fence', 'A fence panel tied', 1),
  bamboo('flute', 'A flute', 1, { uses: [['thin_cane', 1]], makes: ['bamboo_flute', 1] }),
  bamboo('blind', 'A window blind', 2, { uses: [['thin_cane', 2], ['lake_reed', 1]], makes: ['furn_caneBlind', 1] }),
  bamboo('wall', 'A wall mended', 2),
  bamboo('screen', 'A standing screen', 3, { uses: [['purple_bamboo', 2], ['lake_reed', 2]], makes: ['furn_caneScreen', 1] }),
  bamboo('bed', 'A bamboo bed', 3, { uses: [['purple_bamboo', 4], ['thin_cane', 4]], makes: ['furn_caneBed', 1] }),

  boats('mend', 'A net mended', 1),
  boats('rope', 'Rope', 1, { uses: [['lake_reed', 2]], makes: ['twisted_rope', 1] }),
  boats('pitch', 'Pitch', 1, { uses: [['pine_resin', 1]], makes: ['boat_pitch', 1] }),
  boats('perch', 'Smoked perch', 1, { uses: [['willow_perch', 1]], makes: ['smoked_perch', 1] }),
  boats('crabPot', 'A crab pot', 2, { uses: [['thin_cane', 2], ['twisted_rope', 1]], makes: ['crab_pot', 1] }),
  boats('net', 'A hand net', 2, { uses: [['twisted_rope', 1], ['spirit_thread', 1]], makes: ['hand_net', 1] }),
  boats('plank', 'A boat plank', 2, { uses: [['spirit_wood', 2]], makes: ['boat_plank', 1] }),
  boats('sail', 'A small sail', 3, { uses: [['twisted_rope', 1], ['spirit_thread', 2]], makes: ['boat_sail', 1] }),
  boats('tank', 'A fish tank for a boat', 3, { uses: [['boat_plank', 2], ['boat_pitch', 1]], makes: ['boat_tank', 1] }),
  boats('lantern', 'A bow lantern', 3, { uses: [['thin_cane', 1], ['beeswax', 1]], makes: ['boat_lantern', 1] }),

  beasts('feed', 'Beast feed', 1, { uses: [['spirit_rice', 1], ['spirit_grass', 1]], makes: ['beast_feed', 1] }),
  beasts('brush', 'A beast brushed down', 1),
  beasts('wash', 'A beast washed', 1),
  beasts('fence', 'A fence mended', 1),
  beasts('night', 'A night sat up with a mother', 2),
  beasts('stray', 'A stray brought home', 2),
  beasts('ride', 'A shy one ridden', 2),
  beasts('calm', 'A frightened one calmed', 3),
  beasts('pair', 'A pair well chosen', 3),

  { id: 'remedy.antidote', name: 'A plain antidote', craft: null, skill: 'alchemy', rank: 0, taught: true, uses: [['spirit_grass', 2], ['rice_vinegar', 1], ['medicine_jar', 1]], makes: ['plain_antidote', 1] },
];
export const PIECE_BY_ID: Record<string, Piece> = Object.fromEntries(PIECES.map((p) => [p.id, p]));

// ── Left there to ripen (S7) ──
export type LeftKind = 'hive' | 'kiln' | 'jar' | 'pot';
export interface LeftDef {
  name: string;
  /** Hours of the world's clock until it is ready. A jar has its five ages (steamGoods.ts, WINE_AGES) and this is the first. */
  hours: number;
  /** How many of them somebody has at one time. */
  most: number;
  /** Emptied, it stands where it was and fills again. The others are gone from there. */
  stays?: true;
}
export const LEFT: Record<LeftKind, LeftDef> = {
  hive: { name: 'Hive', hours: 6, most: 1, stays: true },
  kiln: { name: 'Kiln', hours: 2, most: 1 },
  jar: { name: 'Jar', hours: 6, most: 6 },
  pot: { name: 'Crab pot', hours: 8, most: 3, stays: true },
};
/** A second hive for a Trusted Hand, and never a third, so that it cannot become a business. */
export const HIVES_TRUSTED = 2;
/** So many of one piece in a firing. */
export const FIRING_MOST = 3;
/** What a full hive holds, by the flowers it stands at. */
export const HIVE_GIVES = 2;
export const HIVE_WAX = 1;
export type HoneyId = 'pale' | 'clear' | 'dark';
export const HONEYS: Record<HoneyId, { itemId: string; by: string }> = {
  pale: { itemId: 'pale_honey', by: 'the grass' },
  clear: { itemId: 'clear_honey', by: 'the lotus' },
  dark: { itemId: 'dark_honey', by: 'the pines' },
};
export const POT_GIVES: [string, number] = ['lake_crab', 2];
/** What every jar of wine takes, besides what its own piece uses. */
export const JAR_USES: [string, number][] = [['spirit_rice', 3], ['wine_yeast', 1], ['jar_seal', 1]];
export const JAR_CUPS = 3;
/** In a jar of humming clay wine gets older so many times as quickly. */
export const SPIRIT_JAR_MULT = 2;

// ── Blessings (S6) ──
export type BlessingId = 'fishing' | 'cord';
export const BLESSINGS: Record<BlessingId, { name: string; line: string; durationSec: number }> = {
  fishing: { name: 'The lake’s blessing', line: 'For an hour a spirit fish bites a quarter more often.', durationSec: 3600 },
  // It is gone at the end of the first journey. The day is for whoever ties it on and stays at home.
  cord: { name: 'A blessing cord', line: 'Spring floods do not slow your next journey.', durationSec: 86_400 },
};
/** A spirit fish bites this many times as often: 7.5 in a hundred, not 6. */
export const BLESSED_FISH_MULT = 1.25;

// ── A bed for the night (S9), a cup of water, a bowl of one's own ──
export const BED_PRICE = 8;
/** The hour somebody wakes. */
export const MORNING_HOUR = 6;
/** The share of their health a cup of spring water gives back. */
export const CUP_HEAL = 0.2;
/** A meal from one of the blue bowls at one's own table lasts this much longer. */
export const BOWL_MEAL_MULT = 1.1;
export const BLUE_BOWLS = ['furn_clayBowlCracked', 'furn_clayBowlThumb', 'furn_clayBowlWhole'];

// ── Deliveries (S13) ──
/** What carrying something from place to place pays: this many kills of the land it is in, before what is asked for is paid. */
export const ORDER_KILLS = 3;
/** Goods asked for are paid at this many times their plain worth. */
export const ORDER_GOODS_MULT = 1.5;
/** The most the goods of one order may be worth, in stones. */
export const ORDER_WORTH_MOST = 60;

// ── What a place gives (knownGain.ts) ──
/** The most karma one deed at a place moves, and the most all of them together ever do. */
export const KARMA_GAIN_MOST = 3;
export const KARMA_GAIN_EVER = 30;
/** A day's lesson in a profession: this share of the level they are on. */
export const SKILL_LESSON_SHARE = 0.05;
