import type { DaoId } from './daos';

/**
 * The worlds up close (roadmap stage 42, release 3; the owner's choices of 2026-11-15): a lit world
 * grows in five steps, seed to sanctuary, by tending it. Each step takes tending, an offering of its
 * region's kind and, for the later steps, your realm. Each step gives insight into the world's Dao, and
 * from Habitable on a keepsake of the world. Four worlds have a rule of their own that tending them
 * takes part in (Fire, Sword, Time, Water). The working is in engine/systems/worldGrowth.ts.
 */

export const WORLD_STAGES = ['Seed', 'Forming', 'Habitable', 'Flourishing', 'Sanctuary'] as const;
export type WorldStage = 0 | 1 | 2 | 3 | 4;
export const SANCTUARY: WorldStage = 4;

export const WORLD_STAGE_SAYS: string[] = [
  'A seed of a world: a stone, warm at the heart, and nothing yet on it.',
  'Forming: land rising out of fire and water, and the first weather.',
  'Habitable: seas, ground and air a life could keep to.',
  'Flourishing: grown thick with life, and lights in the dark at night.',
  'A sanctuary: the world is whole, and the Dao it holds is close enough to touch.',
];

/** The tending each step takes, in seconds: to Forming, Habitable, Flourishing and Sanctuary. */
export const STEP_SEC = [30 * 60, 2 * 3600, 6 * 3600, 16 * 3600];
/** The realm each step needs: none, Core Formation, Void Refinement, Earth Immortal. */
export const STEP_REALM = [0, 3, 6, 9];
/** The offering: so many of the region's gathered goods, of the best kind found at or below this gathering level. */
export const STEP_GOODS_LEVEL = [1, 20, 40, 60];
export const STEP_GOODS_QTY = [20, 40, 60, 80];
/** And spirit stones. */
export const STEP_STONES = [200, 3000, 40_000, 400_000];
/** Each step's insight into the world's Dao, as a share of that Dao's bar at its level. A small world's goes, halved, to its region's great Dao. */
export const STEP_INSIGHT = [0.25, 0.4, 0.6, 1];
export const SMALL_INSIGHT_SHARE = 0.5;
/** From Habitable: a keepsake of the next kind of goods up, so many; at Sanctuary, a Dao Fruit as well. */
export const KEEPSAKE_QTY = [0, 15, 30, 45];

export type GatherSkill = 'herbGathering' | 'mining' | 'woodcutting';

/** What each region's offerings are gathered by (the themes of data/smallDaos.ts). */
export const REGION_GOODS: Record<string, GatherSkill> = {
  'Flame & Combustion': 'mining',
  'Metal & Minerals': 'mining',
  'Earth & Mountains': 'mining',
  'Thunder & Lightning': 'mining',
  'Light & Radiance': 'mining',
  'Sword & Martial Paths': 'mining',
  'Blood & Flesh': 'herbGathering',
  'Life & Healing': 'herbGathering',
  'Crafting & Professions': 'woodcutting',
  'Beasts & Mythic Creatures': 'herbGathering',
  'Wood & Forests': 'woodcutting',
  'Emotion & Human Nature': 'herbGathering',
  'Nature & Weather': 'woodcutting',
  'Wind & Sky': 'woodcutting',
  'Water & Oceans': 'herbGathering',
  'Ice & Winter': 'mining',
  'Shadow & Darkness': 'herbGathering',
  'Poison & Corruption': 'herbGathering',
  'Soul & Spirit': 'herbGathering',
  'Mind & Consciousness': 'woodcutting',
  'Fate & Karma': 'woodcutting',
  'Death & Underworld': 'herbGathering',
  'Dreams & Illusions': 'herbGathering',
  'Balance & Opposites': 'woodcutting',
  'Time & Cycles': 'woodcutting',
  'Space & Dimensions': 'mining',
  'Stars & Cosmos': 'mining',
  'Heaven & Natural Laws': 'mining',
  'Creation & Destruction': 'mining',
  'Forbidden & Transcendent': 'mining',
};

// ── The kinds of world ───────────────────────────────────────

/** The twenty kinds of world the planets are drawn from (world3d/galaxy/planet.ts). */
export type WorldKind =
  | 'volcanic' | 'ocean' | 'bladeMountains' | 'brokenRings' | 'dreamIslands' | 'voidFragments' | 'glacier' | 'storm'
  | 'jungle' | 'stone' | 'crystal' | 'banded' | 'shadowVeins' | 'radiant' | 'crimson' | 'mire' | 'spirit' | 'clockwork'
  | 'starlit' | 'cloudPalace';

export const WORLD_KIND_NAMES: Record<WorldKind, string> = {
  volcanic: 'A volcanic world',
  ocean: 'An ocean world',
  bladeMountains: 'A world of blade mountains',
  brokenRings: 'A broken world in its own rings',
  dreamIslands: 'A world of drifting islands',
  voidFragments: 'Void fragments, held together',
  glacier: 'A frozen world',
  storm: 'A storm world',
  jungle: 'A jungle world',
  stone: 'A world of bare stone',
  crystal: 'A crystal world',
  banded: 'A great banded world',
  shadowVeins: 'A dark world with burning veins',
  radiant: 'A shining world',
  crimson: 'A crimson world',
  mire: 'A mire world',
  spirit: 'A spirit world, half there',
  clockwork: 'A world of turning bands',
  starlit: 'A starlit world',
  cloudPalace: 'A world of cloud and gold',
};

/** The kinds each region's worlds are drawn from: its great Daos take the first, the small ones any. */
export const REGION_KINDS: Record<string, WorldKind[]> = {
  'Flame & Combustion': ['volcanic', 'shadowVeins', 'crimson'],
  'Metal & Minerals': ['crystal', 'stone', 'bladeMountains'],
  'Earth & Mountains': ['stone', 'bladeMountains', 'jungle'],
  'Thunder & Lightning': ['storm', 'banded', 'shadowVeins'],
  'Light & Radiance': ['radiant', 'crystal', 'cloudPalace'],
  'Sword & Martial Paths': ['bladeMountains', 'stone', 'brokenRings'],
  'Blood & Flesh': ['crimson', 'mire', 'volcanic'],
  'Life & Healing': ['jungle', 'ocean', 'dreamIslands'],
  'Crafting & Professions': ['clockwork', 'stone', 'crystal'],
  'Beasts & Mythic Creatures': ['jungle', 'dreamIslands', 'stone'],
  'Wood & Forests': ['jungle', 'mire', 'dreamIslands'],
  'Emotion & Human Nature': ['dreamIslands', 'ocean', 'crimson'],
  'Nature & Weather': ['storm', 'jungle', 'ocean'],
  'Wind & Sky': ['banded', 'dreamIslands', 'cloudPalace'],
  'Water & Oceans': ['ocean', 'glacier', 'dreamIslands'],
  'Ice & Winter': ['glacier', 'crystal', 'stone'],
  'Shadow & Darkness': ['shadowVeins', 'voidFragments', 'spirit'],
  'Poison & Corruption': ['mire', 'crimson', 'jungle'],
  'Soul & Spirit': ['spirit', 'dreamIslands', 'starlit'],
  'Mind & Consciousness': ['crystal', 'spirit', 'clockwork'],
  'Fate & Karma': ['brokenRings', 'starlit', 'clockwork'],
  'Death & Underworld': ['shadowVeins', 'spirit', 'stone'],
  'Dreams & Illusions': ['dreamIslands', 'spirit', 'voidFragments'],
  'Balance & Opposites': ['banded', 'clockwork', 'ocean'],
  'Time & Cycles': ['clockwork', 'brokenRings', 'banded'],
  'Space & Dimensions': ['voidFragments', 'brokenRings', 'starlit'],
  'Stars & Cosmos': ['starlit', 'banded', 'radiant'],
  'Heaven & Natural Laws': ['cloudPalace', 'radiant', 'storm'],
  'Creation & Destruction': ['volcanic', 'voidFragments', 'brokenRings'],
  'Forbidden & Transcendent': ['voidFragments', 'shadowVeins', 'spirit'],
};

// ── The worlds with a rule of their own ───────────────────────

export type WorldRule = 'eruptions' | 'monuments' | 'currents' | 'tides' | 'bolts' | 'gardens' | 'spirits' | 'omens' | 'dreams' | 'fragments';

/** Ten: four in release 3, six more to finish stage 42 (the owner, 2026-11-15). */
export const RULE_WORLDS: Partial<Record<DaoId, WorldRule>> = {
  fire: 'eruptions',
  sword: 'monuments',
  time: 'currents',
  water: 'tides',
  lightning: 'bolts',
  life: 'gardens',
  death: 'spirits',
  star: 'omens',
  dream: 'dreams',
  void: 'fragments',
};

export const RULE_INFO: Record<WorldRule, { name: string; says: string }> = {
  eruptions: {
    name: 'Redirect the eruptions',
    says: 'Three vents build pressure while you tend. Send one down a valley and what it carries builds the world. Left alone, a full vent bursts and the pressure is wasted.',
  },
  monuments: {
    name: 'Restore the sword monuments',
    says: 'Nine broken monuments stand on the blade mountains. Each one you restore with a sword of your own makes tending this world faster, for good.',
  },
  currents: {
    name: 'Choose which lands move forward',
    says: 'The world is four lands, each with its own time. Tend one land at a time; the currents of time shift every half hour, so the land you follow decides how fast the world grows.',
  },
  bolts: {
    name: 'Catch the bolts',
    says: 'Every few minutes of tending, a bolt comes down on the storm world. Catch it before it grounds and its power goes into the world.',
  },
  gardens: {
    name: 'Plant the gardens',
    says: 'Plant up to five beds with the goods this step asks for. Each bed planted makes tending this step faster, until the world grows.',
  },
  spirits: {
    name: 'Lay the restless to rest',
    says: 'Spirits rise as you tend. Lay one to rest and its going builds the world now; bind one to the world and it speeds the next step instead.',
  },
  omens: {
    name: 'Read the sky',
    says: 'An omen shows in the sky every so often while you tend: a favour, a clear sky or a wandering star. Read it before the next one comes, or it is gone.',
  },
  dreams: {
    name: 'Wake the dreaming world',
    says: 'While no one tends it, this world dreams itself forward at a quarter of your pace, two hours at most. Wake it and the dream becomes real.',
  },
  fragments: {
    name: 'Pull the fragments back',
    says: 'Pieces of the void world drift off as you tend, each one slowing it. Pull them back and they bring a little with them.',
  },
  tides: {
    name: 'Store the tides',
    says: 'The world\'s tides follow your own clock, and tending goes with them. At high water you can store a tide, three at most, and let one out later to tend at double pace for twenty minutes.',
  },
};

/** Eruptions: how fast each vent fills while tending (pressure out of 100 a minute), and what sending one down a valley is worth. */
export const VENT_RATES = [2, 3.5, 5];
/** A vent sent down a valley adds this many seconds of tending for each point of its pressure. */
export const VENT_SEC_PER_POINT = 6;

/** Monuments: nine, each +10% tending pace on the Sword world, each restored with one sword. */
export const MONUMENTS = 9;
export const MONUMENT_PACE = 0.1;

/** Currents: the four lands, and the paces the currents bring, shifting every half hour of tending. */
export const TIME_LANDS = ['Dawn', 'Noon', 'Dusk', 'Midnight'];
export const CURRENT_PACES = [0.6, 0.9, 1.3, 1.8];
export const CURRENT_SHIFT_SEC = 30 * 60;

/** Tides: a tide every six hours by your clock; tending at 0.6 to 1.4 times its pace with it. */
export const TIDE_PERIOD_SEC = 6 * 3600;
export const TIDE_LOW = 0.6;
export const TIDE_HIGH = 1.4;
/** A tide can be stored when the water is this high (of 0 to 1), once a tide; three stored at most. */
export const TIDE_STORE_AT = 0.8;
export const TIDE_STORES_MAX = 3;
export const TIDE_RELEASE_SEC = 20 * 60;

// ── Sanctuaries, stewards and expeditions (release 4; the owner's choices of 2026-11-15) ──

/** How many sanctuaries can be active at once: three, five at Earth Immortal, seven at Dao Ancestor. */
export const SANCTUARY_SLOTS: { realm: number; slots: number }[] = [
  { realm: 0, slots: 3 },
  { realm: 9, slots: 5 },
  { realm: 17, slots: 7 },
];
/** An active great Dao's sanctuary gives that Dao's bonus as if this many levels more. */
export const SANCTUARY_LEVELS = 3;
/** A small world's: its region's first great Dao's bonus, as if this many levels. */
export const SMALL_SANCTUARY_LEVELS = 1.5;
/** A small world in a region with no great Dao (the Forbidden): this. */
export const FORBIDDEN_SANCTUARY = { key: 'cultivationPct', value: 2 } as const;

/** A steward tends at this share of your pace, more for a disciple of a higher realm. */
export const STEWARD_BASE = 0.3;
export const STEWARD_PER_REALM = 0.04;
export const STEWARD_MAX = 0.7;

/** Expeditions: from a world at this step or past it, to any other lit world. */
export const EXPEDITION_FROM_STAGE = 2;
/** How long one is away, in hours, by how far it goes (2 within a region, up to 10 across to the halo). */
export const EXPEDITION_HOURS_MIN = 2;
export const EXPEDITION_HOURS_MAX = 10;
/** What one costs: spirit stones an hour away, times one more than your realm. */
export const EXPEDITION_STONES_PER_HOUR = 500;
/** How many can be out at once, by realm. */
export const EXPEDITION_SLOTS: { realm: number; slots: number }[] = [
  { realm: 0, slots: 2 },
  { realm: 9, slots: 3 },
  { realm: 17, slots: 4 },
];
/** What one brings back: so many of the far region's goods, more from a more grown world; insight; and sometimes a rare find. */
export const EXPEDITION_GOODS_BASE = 10;
export const EXPEDITION_GOODS_PER_STAGE = 5;
export const EXPEDITION_INSIGHT = 0.15;
export const EXPEDITION_RARE_CHANCE = 0.1;

export const slotsAt = (table: { realm: number; slots: number }[], realm: number) =>
  table.filter((t) => realm >= t.realm).reduce((n, t) => Math.max(n, t.slots), 0);

// ── The six that finish stage 42 ───────────────────────────────

/** Bolts: one every so much tending, caught within its window, worth so much tending. */
export const BOLT_EVERY_SEC = 8 * 60;
export const BOLT_WINDOW_SEC = 90;
export const BOLT_SEC = 6 * 60;
/** Gardens: five beds, each this much of the step's offering, each this much faster. */
export const GARDEN_BEDS = 5;
export const GARDEN_GOODS = 5;
export const GARDEN_PACE = 0.08;
/** Spirits: one rises every so much tending, five waiting at most; laid to rest, so much tending; bound, so much faster next step, five bound at most. */
export const SPIRIT_EVERY_SEC = 6 * 60;
export const SPIRITS_MAX = 5;
export const SPIRIT_REST_SEC = 5 * 60;
export const SPIRIT_BOUND_PACE = 0.06;
/** Omens: one every so much tending; a favour is so much tending, a clear sky half again faster for a while, a wandering star more keepsake goods. */
export const OMEN_EVERY_SEC = 20 * 60;
export const OMEN_FAVOUR_SEC = 15 * 60;
export const OMEN_CLEAR_SEC = 10 * 60;
export const OMEN_CLEAR_PACE = 1.5;
export const OMEN_STAR_GOODS = 5;
export const OMENS = ['favour', 'clear', 'star'] as const;
export type Omen = (typeof OMENS)[number];
export const OMEN_NAMES: Record<Omen, string> = { favour: 'A favour from heaven', clear: 'A clear sky', star: 'A wandering star' };
/** Dreams: while untended, so much of your pace, banked up to so much. */
export const DREAM_PACE = 0.25;
export const DREAM_MAX_SEC = 2 * 3600;
/** Fragments: one drifts off every so much tending, three at most, each so much slower; pulled back, so much tending. */
export const DRIFT_EVERY_SEC = 10 * 60;
export const DRIFT_MAX = 3;
export const DRIFT_PACE = 0.1;
export const DRIFT_RETURN_SEC = 60;
