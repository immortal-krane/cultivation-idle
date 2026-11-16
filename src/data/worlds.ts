import type { DaoId } from './daos';

/**
 * The Three Thousand as worlds (roadmap stage 42, the owner's galaxy of 2026-11-15): one world for
 * every Dao, set in a galaxy that opens with the Dao page.
 *
 * Every world keeps its place for good, so players learn the geography. The worlds are grouped in
 * regions, one for each theme of the small Daos (data/smallDaos.ts), set along the galaxy's two arms
 * so that related themes are neighbours: the fiery ones together, Life and Death on opposite arms at
 * the same distance from the heart, Heaven and Creation in the bright core, the Forbidden scattered
 * in the halo outside the familiar routes. Each of the game's own Daos stands in the region of its
 * theme, larger and brighter than the small ones around it.
 *
 * A world is lit (data/worlds.ts, engine/systems/worlds.ts): one of the game's own Daos when it has
 * reached Dao Seed in any life, a small Dao when it has arrived (universe.ts, smallDaos). Lit stays lit.
 */

/** Where a region sits: on one of the two arms (at a distance from 0, the heart, to 1, the rim), in the core, or in the halo. */
export type RegionPlace = { arm: 0 | 1; t: number } | { core: number } | { halo: true };

export interface WorldRegion {
  /** The small Daos' theme, exactly as data/smallDaos.ts names it. */
  name: string;
  place: RegionPlace;
}

/** The arms, from the heart outward. Life (arm 0) and Death (arm 1) sit at the same distance, across the galaxy. */
const ARM_0 = [
  'Flame & Combustion',
  'Metal & Minerals',
  'Earth & Mountains',
  'Thunder & Lightning',
  'Light & Radiance',
  'Sword & Martial Paths',
  'Blood & Flesh',
  'Life & Healing',
  'Crafting & Professions',
  'Beasts & Mythic Creatures',
  'Wood & Forests',
  'Emotion & Human Nature',
  'Nature & Weather',
  'Wind & Sky',
];
const ARM_1 = [
  'Water & Oceans',
  'Ice & Winter',
  'Shadow & Darkness',
  'Poison & Corruption',
  'Soul & Spirit',
  'Mind & Consciousness',
  'Fate & Karma',
  'Death & Underworld',
  'Dreams & Illusions',
  'Balance & Opposites',
  'Time & Cycles',
  'Space & Dimensions',
  'Stars & Cosmos',
];

/** Both arms spaced alike, so the nth region of one sits across the galaxy from the nth of the other. */
const ARM_SLOTS = Math.max(ARM_0.length, ARM_1.length) - 1;
const armRegions = (names: string[], arm: 0 | 1): WorldRegion[] =>
  names.map((name, i) => ({ name, place: { arm, t: 0.14 + (0.84 * i) / ARM_SLOTS } }));

export const WORLD_REGIONS: WorldRegion[] = [
  ...armRegions(ARM_0, 0),
  ...armRegions(ARM_1, 1),
  { name: 'Heaven & Natural Laws', place: { core: 0 } },
  { name: 'Creation & Destruction', place: { core: 1 } },
  { name: 'Forbidden & Transcendent', place: { halo: true } },
];

export const REGION_BY_NAME: Record<string, WorldRegion> = Object.fromEntries(WORLD_REGIONS.map((r) => [r.name, r]));

/** The region each of the game's own Daos stands in. */
export const MAIN_DAO_REGION: Record<DaoId, string> = {
  fire: 'Flame & Combustion',
  magma: 'Flame & Combustion',
  water: 'Water & Oceans',
  rain: 'Water & Oceans',
  earth: 'Earth & Mountains',
  stone: 'Earth & Mountains',
  sand: 'Earth & Mountains',
  wind: 'Wind & Sky',
  cloud: 'Wind & Sky',
  lightning: 'Thunder & Lightning',
  tribulation: 'Thunder & Lightning',
  ice: 'Ice & Winter',
  snow: 'Ice & Winter',
  light: 'Light & Radiance',
  sun: 'Light & Radiance',
  yang: 'Light & Radiance',
  darkness: 'Shadow & Darkness',
  moon: 'Shadow & Darkness',
  yin: 'Shadow & Darkness',
  wood: 'Wood & Forests',
  metal: 'Metal & Minerals',
  crystal: 'Metal & Minerals',
  poison: 'Poison & Corruption',
  gu: 'Poison & Corruption',
  blood: 'Blood & Flesh',
  strength: 'Blood & Flesh',
  soul: 'Soul & Spirit',
  wisdom: 'Mind & Consciousness',
  truth: 'Mind & Consciousness',
  life: 'Life & Healing',
  medicine: 'Life & Healing',
  death: 'Death & Underworld',
  samsara: 'Death & Underworld',
  time: 'Time & Cycles',
  eternity: 'Time & Cycles',
  celestialCycle: 'Time & Cycles',
  space: 'Space & Dimensions',
  spacetime: 'Space & Dimensions',
  void: 'Space & Dimensions',
  infinity: 'Space & Dimensions',
  star: 'Stars & Cosmos',
  constellation: 'Stars & Cosmos',
  astral: 'Stars & Cosmos',
  gravity: 'Stars & Cosmos',
  heaven: 'Heaven & Natural Laws',
  order: 'Heaven & Natural Laws',
  world: 'Heaven & Natural Laws',
  karma: 'Fate & Karma',
  fate: 'Fate & Karma',
  fortune: 'Fate & Karma',
  creation: 'Creation & Destruction',
  destruction: 'Creation & Destruction',
  primordial: 'Creation & Destruction',
  origin: 'Creation & Destruction',
  chaos: 'Creation & Destruction',
  balance: 'Balance & Opposites',
  taiji: 'Balance & Opposites',
  emotion: 'Emotion & Human Nature',
  desire: 'Emotion & Human Nature',
  freedom: 'Emotion & Human Nature',
  illusion: 'Dreams & Illusions',
  dream: 'Dreams & Illusions',
  oblivion: 'Dreams & Illusions',
  mist: 'Nature & Weather',
  sword: 'Sword & Martial Paths',
  saber: 'Sword & Martial Paths',
  spear: 'Sword & Martial Paths',
  bow: 'Sword & Martial Paths',
  staff: 'Sword & Martial Paths',
  whip: 'Sword & Martial Paths',
  fan: 'Sword & Martial Paths',
  fist: 'Sword & Martial Paths',
  palm: 'Sword & Martial Paths',
  shield: 'Sword & Martial Paths',
  alchemy: 'Crafting & Professions',
  forging: 'Crafting & Professions',
  formation: 'Crafting & Professions',
  talisman: 'Crafting & Professions',
  puppet: 'Crafting & Professions',
  music: 'Crafting & Professions',
  painting: 'Crafting & Professions',
  calligraphy: 'Crafting & Professions',
  cooking: 'Crafting & Professions',
  beastTaming: 'Beasts & Mythic Creatures',
};

/** One of the game's own Daos lights its world at this level: Dao Seed. */
export const WORLD_LIT_LEVEL = 6;

/**
 * How far apart two regions are, 0 the same region to about 2 (across the galaxy to the halo), for
 * how long an expedition between them takes (stage 42, release 4).
 */
export function regionDistance(a: string, b: string): number {
  if (a === b) return 0;
  const pa = REGION_BY_NAME[a]?.place;
  const pb = REGION_BY_NAME[b]?.place;
  if (!pa || !pb) return 1;
  const where = (p: RegionPlace): { arm: number; t: number } | null => ('arm' in p ? p : 'core' in p ? { arm: -1, t: 0 } : null);
  const wa = where(pa);
  const wb = where(pb);
  // The halo is out past everything.
  if (!wa || !wb) return 2;
  if (wa.arm === -1 || wb.arm === -1) return 0.3 + Math.max(wa.t, wb.t);
  return wa.arm === wb.arm ? Math.abs(wa.t - wb.t) : 0.5 + (wa.t + wb.t) / 2;
}
