// The crafts of the Steam world (docs/world-plan/TWO-LANDS-PLAN.md, S4 to S7 and section 9): what one can be shown by a potter, a
// bee keeper, a brewer, a basket maker, a boat builder and a breeder, and by eight more in the lands beyond (docs/world-plan/improve/
// CRAFTS.md); what is left somewhere to ripen; and the blessings. The staff is
// no craft here: Willow Staff Hall has its own six ranks (src/steam/schools).
//
// A rank is three DIFFERENT pieces, never thirty of the same, and no new bar: each craft counts for a profession the game has.
// What is done with this is engine/systems/steamCraft.ts, leftThere.ts and blessing.ts.
import type { SkillId } from './types';

export type CraftId = 'clay' | 'bees' | 'brewing' | 'bamboo' | 'boats' | 'beasts' | 'paper' | 'lamps' | 'weaving' | 'glass' | 'stone' | 'tea' | 'bone' | 'bells';
/** `says`: the teacher's word at the bench, where the place has none of its own (spots/types.ts, Work). */
export const CRAFTS: Record<CraftId, { name: string; skill: SkillId; says?: string }> = {
  clay: { name: 'Clay', skill: 'forging' },
  bees: { name: 'Bees', skill: 'cuisine' },
  brewing: { name: 'Brewing', skill: 'cuisine' },
  bamboo: { name: 'Bamboo', skill: 'woodcutting' },
  boats: { name: 'Boats and nets', skill: 'fishing' },
  beasts: { name: 'Beasts in the hand', skill: 'beastTaming' },
  paper: { name: 'Paper', skill: 'talismans', says: 'Cut it, beat it, float it, and then keep your hands off it. The last is the one that people cannot learn.' },
  lamps: { name: 'Lamps', skill: 'puppetry', says: 'Wick first. Then wax. Then you stop talking, because it smokes.' },
  weaving: { name: 'Weaving', skill: 'formations', says: 'If you hurry, it knows. Sit down, breathe out, and let the thread come to you. It has nowhere else to be.' },
  glass: { name: 'Glass', skill: 'alchemy', says: 'It is sand that has been talked round. Do not look at the fire. Look at what the fire is looking at.' },
  stone: { name: 'Stone and jade', skill: 'mining', says: 'Wet it first. Dry, they all say that they are jade. Then find the line, and do not argue with it.' },
  tea: { name: 'Tea', skill: 'herbGathering', says: 'Pick it, let it lie, roll it, fire it. All in one day, and quietly. The leaf has had a long morning too.' },
  bone: { name: 'Bone carving', skill: 'enchanting', says: 'It was somebody, so mind your manners. Go with the grain, and nothing will break that was not going to.' },
  bells: { name: 'Bells', skill: 'forging', says: 'Any fool can do the bronze. You and I are here for the hole in the middle. Pass me the tongs.' },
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
const paper = of('paper');
const lamps = of('lamps');
const weaving = of('weaving');
const glass = of('glass');
const stone = of('stone');
const tea = of('tea');
const bone = of('bone');
const bells = of('bells');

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
  // The flour comes from a miller and from nowhere else.
  bees('millrace', 'A Millrace cake', 2, { uses: [['flour', 2], ['pale_honey', 1]], makes: ['millrace_cake', 1] }),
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

  // The eight of the second layer (docs/world-plan/improve/CRAFTS.md). None of them has a deed: whoever gives a craft a bench has
  // given all of it, but for what is fired, which wants a kiln. The last of each is for a Trusted Hand.
  paper('sheet', 'Talisman paper', 1, { uses: [['lake_reed', 2]], makes: ['talisman_paper', 2] }),
  paper('painting', 'Sheets for painting', 1, { uses: [['lake_reed', 1]], makes: ['xuan_sheet', 2] }),
  paper('wrap', 'Tea paper', 1, { uses: [['lake_reed', 1]], makes: ['tea_paper', 1] }),
  paper('waxed', 'Waxed paper', 1, { uses: [['lake_reed', 2], ['beeswax', 1]], makes: ['waxed_paper', 2] }),
  paper('pressed', 'Pressed paper', 2, { uses: [['lake_reed', 2], ['spirit_wood', 1], ['spirit_grass', 1]], makes: ['pressed_paper', 1] }),
  paper('charm', 'A paper charm', 2, { uses: [['talisman_paper', 1], ['spirit_ink', 1]], makes: ['paper_charm', 1] }),
  paper('umbrella', 'A paper umbrella', 2, { uses: [['waxed_paper', 2], ['purple_bamboo', 1]], makes: ['paper_umbrella', 1] }),
  paper('silk', 'Cloud silk sheets', 3, { uses: [['lake_reed', 3], ['spirit_thread', 1]], makes: ['cloud_silk_sheet', 2] }),
  paper('fan', 'A war fan', 3, { uses: [['waxed_paper', 2], ['purple_bamboo', 2], ['iron_ore', 1]], makes: ['paper_war_fan', 1] }),
  paper('almanac', 'A small almanac', 3, { uses: [['talisman_paper', 3], ['spirit_ink', 1], ['seal_stone', 1]], makes: ['small_almanac', 1] }),
  paper('nightCharm', 'A charm for the whole night', 4, { uses: [['waxed_paper', 2], ['spirit_ink', 2], ['silk_cord', 1]], makes: ['night_charm', 1] }),

  lamps('wick', 'A wick', 1, { uses: [['soul_moth_silk', 1]], makes: ['lamp_wick', 1] }),
  lamps('dip', 'A tallow dip', 1, { uses: [['lamp_wick', 1], ['beast_meat', 1]], makes: ['tallow_dip', 1] }),
  lamps('water', 'A lamp for the water', 1, { uses: [['lamp_wick', 1], ['talisman_paper', 1]], makes: ['water_lamp', 1] }),
  lamps('paper', 'A paper lantern', 2, { uses: [['lamp_wick', 1], ['waxed_paper', 1], ['wooden_parts', 1]], makes: ['paper_lantern', 1] }),
  lamps('digger', 'A digger’s lamp', 2, { uses: [['lamp_wick', 1], ['copper_ore', 3], ['beeswax', 1]], makes: ['diggers_lamp', 1] }),
  lamps('bow', 'A bow lantern', 2, { uses: [['lamp_wick', 1], ['waxed_paper', 1]], makes: ['boat_lantern', 1] }),
  lamps('tide', 'A tide lamp', 3, { uses: [['lamp_wick', 1], ['lamp_chimney', 1], ['copper_ore', 2]], makes: ['tide_lamp', 1] }),
  lamps('scented', 'A scented lamp', 3, { uses: [['lamp_wick', 1], ['dew_lotus', 1], ['beeswax', 1]], makes: ['scented_lamp', 1] }),
  lamps('reading', 'A reading lamp', 3, { uses: [['lamp_wick', 2], ['clear_pane', 1]], makes: ['reading_lamp', 1] }),
  lamps('long', 'A lamp for the long night', 4, { uses: [['lamp_wick', 2], ['lamp_chimney', 1], ['spirit_jade', 1]], makes: ['long_night_lamp', 1] }),

  weaving('skein', 'A skein of cloud silk', 1, { uses: [['cloud_thread', 2]], makes: ['cloud_skein', 1] }),
  weaving('thread', 'Spirit thread', 1, { uses: [['cloud_thread', 3]], makes: ['spirit_thread', 1] }),
  weaving('cord', 'A silk cord', 1, { uses: [['cloud_thread', 1]], makes: ['silk_cord', 1] }),
  weaving('sieve', 'A silk sieve', 2, { uses: [['cloud_skein', 1], ['wooden_parts', 1]], makes: ['silk_sieve', 1] }),
  weaving('apron', 'A picking apron', 2, { uses: [['cloud_skein', 2]], makes: ['picking_apron', 1] }),
  weaving('cushion', 'A cushion', 2, { uses: [['cloud_skein', 2], ['spirit_rice', 7]], makes: ['furn_cushion', 1] }),
  weaving('ribbon', 'A ribbon to burn', 3, { uses: [['cloud_skein', 1], ['spirit_ink', 1]], makes: ['wish_ribbon', 1] }),
  weaving('sail', 'A silk sail', 3, { uses: [['cloud_skein', 3], ['silk_cord', 2]], makes: ['boat_sail', 1] }),
  weaving('flags', 'Array flags', 3, { uses: [['cloud_skein', 2], ['spirit_wood', 1]], makes: ['array_flag', 2] }),
  // The jade is ground to dust and woven in: that is what turns the qi aside.
  weaving('robe', 'A cloud silk robe', 4, { uses: [['cloud_skein', 8], ['spirit_jade', 12]], makes: ['cloud_silk_robe', 1] }),

  // What is melted goes through the kiln, up to three of one kind together, as pots do.
  glass('beads', 'Glass beads', 1, { from: 'kiln', uses: [['glass_sand', 1]], makes: ['glass_beads', 1] }),
  glass('vial', 'A glass vial', 1, { from: 'kiln', uses: [['glass_sand', 1]], makes: ['glass_vial', 1] }),
  glass('cup', 'A resin cup', 1, { from: 'kiln', uses: [['glass_sand', 2]], makes: ['resin_cup', 1] }),
  glass('chimney', 'A lamp chimney', 2, { from: 'kiln', uses: [['glass_sand', 2]], makes: ['lamp_chimney', 1] }),
  glass('pane', 'A clear pane', 2, { from: 'kiln', uses: [['glass_sand', 3]], makes: ['clear_pane', 1] }),
  glass('lens', 'A cutter’s lens', 2, { uses: [['clear_pane', 1]], makes: ['cutters_lens', 1] }),
  glass('drops', 'Drops for the eyes', 3, { uses: [['glass_vial', 1], ['dew_lotus', 1], ['spirit_grass', 1]], makes: ['eye_drops', 2] }),
  glass('tincture', 'Lotus tincture', 3, { uses: [['glass_vial', 1], ['dew_lotus', 2]], makes: ['lotus_tincture', 1] }),
  glass('tank', 'A fish tank for a boat', 3, { uses: [['clear_pane', 2], ['boat_pitch', 2]], makes: ['boat_tank', 1] }),
  glass('compass', 'A compass under glass', 4, { uses: [['clear_pane', 2], ['copper_ingot', 4]], makes: ['bronze_compass', 1] }),

  stone('dish', 'A panning dish', 1, { uses: [['shelf_stone', 2]], makes: ['panning_dish', 1] }),
  stone('sickle', 'A stone sickle', 1, { uses: [['shelf_stone', 2], ['spirit_wood', 1]], makes: ['stone_sickle', 1] }),
  stone('seal', 'A seal', 1, { uses: [['shelf_stone', 1]], makes: ['seal_stone', 1] }),
  stone('crabPot', 'A crab pot that sinks', 2, { uses: [['shelf_stone', 1], ['thin_cane', 2]], makes: ['crab_pot', 1] }),
  stone('refining', 'A refining stone', 2, { uses: [['shelf_stone', 3], ['iron_ore', 2]], makes: ['refining_stone', 1] }),
  stone('lantern', 'A stone lantern', 2, { uses: [['shelf_stone', 4], ['lamp_wick', 1], ['spirit_jade', 1]], makes: ['furn_lantern', 1] }),
  stone('parts', 'Jade cut for puppets', 3, { uses: [['shelf_stone', 4], ['spirit_jade', 1]], makes: ['jade_parts', 2] }),
  stone('flag', 'A flag with a jade core', 3, { uses: [['shelf_stone', 5], ['spirit_jade', 1], ['array_flag', 1]], makes: ['jade_array_flag', 1] }),
  stone('pendant', 'A jade pendant', 3, { uses: [['shelf_stone', 5], ['spirit_jade', 3], ['silk_cord', 1]], makes: ['jade_pendant', 1] }),
  stone('bed', 'A stone bed', 4, { uses: [['shelf_stone', 8], ['spirit_jade', 9], ['cloud_skein', 2]], makes: ['furn_bed', 1] }),

  tea('plain', 'Plain tea', 1, { uses: [['tea_leaf', 2]], makes: ['plain_tea', 1] }),
  tea('rice', 'Rice tea', 1, { uses: [['tea_leaf', 1], ['spirit_rice', 1]], makes: ['rice_tea', 1] }),
  tea('feed', 'Beast feed from old leaves', 1, { uses: [['tea_leaf', 1], ['spirit_rice', 1]], makes: ['beast_feed', 1] }),
  tea('cake', 'A pressed tea cake', 2, { uses: [['tea_leaf', 3], ['tea_paper', 1]], makes: ['tea_cake', 1] }),
  tea('lotus', 'Lotus tea', 2, { uses: [['tea_leaf', 2], ['dew_lotus', 1]], makes: ['lotus_tea', 1] }),
  tea('honey', 'Honey tea', 2, { uses: [['tea_leaf', 1], ['pale_honey', 1]], makes: ['honey_tea', 1] }),
  tea('whisked', 'Whisked tea', 3, { uses: [['tea_cake', 1]], makes: ['whisked_tea', 2] }),
  tea('night', 'Night tea', 3, { uses: [['tea_cake', 1], ['dew_lotus', 1]], makes: ['night_tea', 2] }),
  tea('first', 'First leaf', 3, { uses: [['tea_leaf', 4]], makes: ['first_leaf_tea', 1] }),
  tea('enlightenment', 'Dao enlightenment tea', 4, { uses: [['tea_leaf', 6], ['jade_ginseng', 2], ['frost_orchid', 3]], makes: ['dao_enlightenment_tea', 1] }),

  bone('knife', 'A bone knife', 1, { uses: [['whale_bone', 2]], makes: ['bone_knife', 1] }),
  bone('broth', 'Whale broth', 1, { uses: [['whale_bone', 2]], makes: ['whale_broth', 1] }),
  bone('feed', 'Beast feed with bone meal', 1, { uses: [['whale_bone', 1], ['spirit_rice', 1]], makes: ['beast_feed', 1] }),
  bone('comb', 'A thread comb', 2, { uses: [['whale_bone', 3]], makes: ['thread_comb', 1] }),
  bone('arrows', 'Arrows with bone heads', 2, { uses: [['whale_bone', 2], ['ironwood', 1]], makes: ['ironwood_arrow', 3] }),
  bone('oracle', 'A bone to ask', 2, { uses: [['whale_bone', 2], ['spirit_ink', 1]], makes: ['oracle_bone', 1] }),
  bone('amber', 'Grey amber incense', 3, { uses: [['whale_bone', 1], ['dew_lotus', 1]], makes: ['grey_amber', 1] }),
  bone('knuckles', 'Knuckles on a bone grip', 3, { uses: [['whale_bone', 3], ['iron_ore', 3]], makes: ['iron_knuckles', 1] }),
  bone('brush', 'A brush with a bone handle', 3, { uses: [['whale_bone', 5], ['wolf_pelt', 10]], makes: ['wolf_hair_brush', 1] }),
  bone('bow', 'A horn bow', 4, { uses: [['whale_bone', 5], ['boar_tusk', 8], ['ironwood', 4]], makes: ['horn_recurve_bow', 1] }),

  bells('bronze', 'Bell bronze', 1, { from: 'kiln', uses: [['bell_tin', 1], ['copper_ore', 3]], makes: ['bell_bronze', 1] }),
  bells('small', 'Little bells', 1, { from: 'kiln', uses: [['bell_tin', 2], ['copper_ore', 1]], makes: ['little_bell', 2] }),
  bells('clapper', 'A clapper', 1, { uses: [['bell_tin', 1], ['iron_ore', 1]], makes: ['bell_clapper', 1] }),
  bells('moth', 'A moth bell', 2, { uses: [['little_bell', 1], ['silk_cord', 1], ['glass_beads', 1]], makes: ['moth_bell', 1] }),
  bells('copper', 'Copper poured clean', 2, { from: 'kiln', uses: [['bell_tin', 2], ['copper_ore', 4]], makes: ['copper_ingot', 1] }),
  bells('parts', 'Small iron parts', 2, { uses: [['bell_tin', 2], ['iron_ore', 1]], makes: ['iron_parts', 2] }),
  bells('furnace', 'A pill furnace', 3, { from: 'kiln', uses: [['bell_bronze', 6], ['iron_ore', 3]], makes: ['bronze_furnace', 1] }),
  bells('wok', 'A wok cast in one pour', 3, { from: 'kiln', uses: [['bell_tin', 3], ['iron_ore', 9]], makes: ['iron_wok', 1] }),
  bells('hammer', 'A hammer that rings true', 3, { uses: [['bell_clapper', 1], ['bell_tin', 1], ['iron_ore', 6], ['spirit_wood', 1]], makes: ['iron_hammer', 1] }),
  bells('incense', 'An incense burner', 4, { from: 'kiln', uses: [['bell_bronze', 6], ['copper_ingot', 21]], makes: ['furn_incense', 1] }),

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
