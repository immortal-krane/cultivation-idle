import type { ItemDef, SkillActionDef } from './types';

// Fishing (roadmap stage 58, Release 4, engine/systems/fishing.ts). Five waters and five baits; each
// water fished with each bait is a recipe of its own. A water holds a common fish and a spirit fish,
// and each fish likes one bait: with it, a common fish comes two at a time and a spirit fish four
// times as often. Which bait takes which fish is learned by trying, and a recipe's card keeps what it
// has caught (the fish book). Spirit fish go to the kitchen (five dishes at Cuisine) and to the pond
// in the Spirit Spring room, which breeds them. Emoji until the fish are painted.

export interface BaitDef {
  id: string;
  name: string;
  icon: string;
  level: number;
  realmReq?: number;
  inputs: [string, number][];
  description: string;
  /** Fish landed per bite, for the immortal world's baits. */
  haul?: number;
  /** The waters it is worth casting in, when not every one. */
  waters?: string[];
  /** What a cast with it into the Drowned Abyss teaches, for the baits past that water's own level. */
  deepXp?: number;
}

export const BAITS: BaitDef[] = [
  { id: 'bait_worms', name: 'Spirit Worms', icon: '🪱', level: 1, inputs: [['spirit_grass', 2]], description: 'Worms dug from under spirit grass. Most fish will take them.' },
  { id: 'bait_dough', name: 'Rice Dough Bait', icon: '🍙', level: 12, inputs: [['spirit_rice', 2], ['spirit_grass', 1]], description: 'Sticky rice dough rolled with grass. The bottom-feeders love it.' },
  { id: 'bait_blood', name: 'Blood Bait', icon: '🩸', level: 30, realmReq: 1, inputs: [['blood_essence', 1]], description: 'A drop of beast blood in a twist of paper. Hunters in the water smell it a long way off.' },
  { id: 'bait_pellets', name: 'Qi Pellets', icon: '🟡', level: 55, realmReq: 3, inputs: [['spirit_stone_shard', 1], ['dew_lotus', 2]], description: 'Lotus paste pressed round a sliver of spirit stone. Spirit fish rise to the qi in it.' },
  { id: 'bait_pearl', name: 'Dragon Pearl Paste', icon: '🫧', level: 85, realmReq: 5, deepXp: 520, inputs: [['dragon_blood_grass', 1], ['frost_jade', 1]], description: 'Dragon blood grass ground with frost jade until it glows. What lives in the deepest water comes for it.' },
  // Past 99 (data/pastNinetyNine.ts): the immortal world's herbs as bait, cast only into the Drowned
  // Abyss, each landing more of what bites.
  { id: 'bait_cloudsea', name: 'Cloudsea Lingzhi Bait', icon: '🍄', level: 101, realmReq: 9, deepXp: 760, inputs: [['cloudsea_lingzhi', 1]], haul: 2, waters: ['abyss'], description: 'Lingzhi from above the clouds. What bites it comes up two at a time.' },
  { id: 'bait_daograss', name: 'Dao Grass Bait', icon: '🌿', level: 107, realmReq: 12, deepXp: 1000, inputs: [['heaven_dao_grass', 1]], haul: 3, waters: ['abyss'], description: 'Heavenly Dao Grass twisted into a lure. Three come up at a time.' },
  { id: 'bait_ninelotus', name: 'Nine-Revolution Lotus Bait', icon: '🪷', level: 113, realmReq: 15, deepXp: 1280, inputs: [['nine_turn_lotus', 1]], haul: 4, waters: ['abyss'], description: 'A petal of the immortal lotus. Four come up at a time.' },
  { id: 'bait_primordial', name: 'Primordial Ginseng Bait', icon: '🫚', level: 119, realmReq: 18, deepXp: 1630, inputs: [['primordial_ginseng', 1]], haul: 5, waters: ['abyss'], description: 'A sliver of primordial ginseng. Five come up at a time.' },
];

export interface FishDef {
  id: string;
  name: string;
  icon: string;
  spirit: boolean;
  /** The bait it likes. */
  likes: string;
  sellPrice: number;
  description: string;
}

export interface WaterDef {
  id: string;
  name: string;
  icon: string;
  level: number;
  realmReq?: number;
  intervalSec: number;
  xp: number;
  fish: [FishDef, FishDef];
}

const fish = (id: string, name: string, icon: string, spirit: boolean, likes: string, sellPrice: number, description: string): FishDef => ({ id, name, icon, spirit, likes, sellPrice, description });

/**
 * Experience is set level with the other gathering crafts (measured 2026-12-22): a cast taught half as
 * much a second as they did at level 50, and a fifth by 95. `stage58r4.test.ts` holds them together.
 */
export const WATERS: WaterDef[] = [
  {
    id: 'stream', name: 'Cloudrest Stream', icon: '🏞️', level: 1, intervalSec: 5, xp: 13,
    fish: [
      fish('stream_minnow', 'Silver Stream Minnow', '🐟', false, 'bait_worms', 3, 'Quick little fish of the Foothills streams.'),
      fish('jade_carp', 'Jade-Scale Carp', '🎏', true, 'bait_dough', 40, 'A carp with scales like green jade. The streams keep few of them.'),
    ],
  },
  {
    id: 'lake', name: 'Willowmere Lake', icon: '🌊', level: 15, intervalSec: 6, xp: 44,
    fish: [
      fish('willow_perch', 'Willow Perch', '🐟', false, 'bait_dough', 6, 'Fat perch from under the willow roots.'),
      fish('moon_koi', 'Moon-Pale Koi', '🎏', true, 'bait_worms', 90, 'A white koi that swims up only when the lake is still.'),
    ],
  },
  {
    id: 'marsh', name: 'Blackwind Marsh Channels', icon: '🌾', level: 33, realmReq: 1, intervalSec: 7, xp: 91,
    fish: [
      fish('mud_eel', 'Marsh Mud Eel', '🐍', false, 'bait_blood', 14, 'An eel that lives in the black mud and bites what it finds.'),
      fish('venomfin', 'Venomfin', '🐡', true, 'bait_blood', 220, 'A marsh fish with poison in its fins. Cooked with care, it sharpens the senses.'),
    ],
  },
  {
    id: 'sea', name: 'The Eastern Shallows', icon: '🌅', level: 50, realmReq: 2, intervalSec: 8, xp: 154,
    fish: [
      fish('silver_mackerel', 'Silver Mackerel', '🐟', false, 'bait_worms', 26, 'Shoals of it run along the coast at dawn.'),
      fish('tide_dragonfish', 'Tide Dragonfish', '🐉', true, 'bait_pellets', 600, 'A fish with a dragon’s whiskers that rides the tide in.'),
    ],
  },
  {
    id: 'abyss', name: 'The Drowned Abyss', icon: '🕳️', level: 72, realmReq: 4, intervalSec: 10, xp: 320,
    fish: [
      fish('abyss_lanternfish', 'Abyss Lanternfish', '🏮', false, 'bait_pellets', 70, 'It hangs its own light in the dark water.'),
      fish('star_whale_fry', 'Star Whale Fry', '🐋', true, 'bait_pearl', 2000, 'The young of something vast. Its skin holds a field of stars.'),
    ],
  },
];

export const FISH: FishDef[] = WATERS.flatMap((w) => w.fish);
export const FISH_BY_ID: Record<string, FishDef> = Object.fromEntries(FISH.map((f) => [f.id, f]));
export const WATER_BY_ID: Record<string, WaterDef> = Object.fromEntries(WATERS.map((w) => [w.id, w]));
export const BAIT_BY_ID: Record<string, BaitDef> = Object.fromEntries(BAITS.map((b) => [b.id, b]));

/** A spirit fish's chance on a cast, and with its own bait. */
export const SPIRIT_CHANCE = 0.06;
export const LIKED_MULT = 4;

const DISH_NAMES = ['Stream Minnow Soup', 'Steamed Willow Perch', 'Venomfin Slices', 'Tide Dragonfish Broth', 'Starlit Abyss Feast'];
const DISH_BUFFS = [
  { key: 'qiRegenPct' as const, value: 5 },
  { key: 'maxHpPct' as const, value: 6 },
  { key: 'critChancePct' as const, value: 3 },
  { key: 'insightPct' as const, value: 5 },
  { key: 'cultivationPct' as const, value: 8 },
];

export const FISHING_ITEMS: ItemDef[] = [
  ...BAITS.map((b) => ({ id: b.id, name: b.name, category: 'material' as const, icon: b.icon, sellPrice: 2 + b.level, description: `${b.description} Bait for Fishing.` })),
  ...FISH.map((f) => ({ id: f.id, name: f.name, category: 'material' as const, icon: f.icon, sellPrice: f.sellPrice, description: `${f.description}${f.spirit ? ' A spirit fish: the kitchen wants it, and two of a kind breed in a pond.' : ''}` })),
  ...WATERS.map((w, i) => ({
    id: `dish_${w.id}`,
    name: DISH_NAMES[i],
    category: 'food' as const,
    icon: '🍣',
    sellPrice: Math.round(w.fish[0].sellPrice * 3 + w.fish[1].sellPrice * 0.6),
    description: `Cooked from fish caught in ${w.name.replace(/^The /, 'the ')}.`,
    food: { heal: 150 * (i + 1) * (i + 1), buff: { name: DISH_NAMES[i], modifiers: [DISH_BUFFS[i]], durationSec: 900 } },
  })),
];

/** Bait recipes at Fishing, every water with every bait at Fishing, and a dish for each water at Cuisine. */
export function fishingActions(): SkillActionDef[] {
  const baits: SkillActionDef[] = BAITS.map((b) => ({
    id: `fish_bait_${b.id}`,
    skill: 'fishing',
    name: b.name,
    icon: b.icon,
    level: b.level,
    intervalSec: 4,
    xp: Math.max(3, Math.round(b.level * 1.2)),
    ...(b.realmReq !== undefined ? { realmReq: b.realmReq } : {}),
    inputs: b.inputs.map(([itemId, qty]) => ({ itemId, qty })),
    outputs: [{ itemId: b.id, qty: 5 }],
    description: b.description,
  }));
  const casts: SkillActionDef[] = WATERS.flatMap((w) =>
    BAITS.filter((b) => !b.waters || b.waters.includes(w.id)).map((b) => {
      const level = Math.max(w.level, b.level);
      const realmReq = Math.max(w.realmReq ?? 0, b.realmReq ?? 0);
      return {
        id: `fish_${w.id}_${b.id}`,
        skill: 'fishing' as const,
        name: `${w.name}, ${b.name}`,
        icon: w.icon,
        level,
        intervalSec: w.intervalSec,
        xp: w.id === 'abyss' ? (b.deepXp ?? w.xp) : w.xp,
        ...(realmReq ? { realmReq } : {}),
        inputs: [{ itemId: b.id, qty: 1 }],
        // What can be caught there, for the pages that ask where a fish comes from; the catch itself is
        // rolled by engine/systems/fishing.ts.
        outputs: [
          { itemId: w.fish[0].id, qty: 1, chance: 1 - SPIRIT_CHANCE },
          { itemId: w.fish[1].id, qty: 1, chance: SPIRIT_CHANCE },
        ],
        fishing: { water: w.id, bait: b.id },
      };
    }),
  );
  const dishes: SkillActionDef[] = WATERS.map((w, i) => ({
    id: `cook_dish_${w.id}`,
    skill: 'cuisine',
    name: DISH_NAMES[i],
    icon: '🍣',
    level: [5, 20, 38, 55, 78][i],
    ...(i >= 2 ? { realmReq: [2, 3, 4][i - 2] } : {}),
    intervalSec: 6,
    xp: [10, 40, 90, 160, 320][i],
    inputs: [
      { itemId: w.fish[0].id, qty: 3 },
      { itemId: w.fish[1].id, qty: 1 },
    ],
    outputs: [{ itemId: `dish_${w.id}`, qty: 2 }],
    description: `${w.fish[0].name} with one ${w.fish[1].name}.`,
  }));
  return [...baits, ...casts, ...dishes];
}

// ── The pond ──

/**
 * How often each pair in the pond gives another, and how many it holds. Adorian (2026-12-03): one
 * fish every six hours, eight at most, was slower than buying them. Now every pair breeds, the
 * Spirit Spring's later levels widen the pond, and a skilled angler keeps it breeding faster.
 */
export const POND_BREED_SEC = 6 * 3600;
export const POND_MAX = 8;
/** Room in the pond for each Spirit Spring level past the first (44 at level 10). */
export const POND_PER_SPRING = 4;
/** Fishing level at which the pond breeds twice as fast (three times at twice this). */
export const POND_FISHING_HALF = 50;
