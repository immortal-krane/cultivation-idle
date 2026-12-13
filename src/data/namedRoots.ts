import type { BaseElement, ItemDef, SkillActionDef } from './types';

// Named roots (the Spirit Roots plan, Release 2). A named root is not a grade and adds no element:
// it is something a root you already hold wakes into, found by a deed. Found is for every life after
// (legacy.rootsFound), like a found race. Awakening is a choice, one named root a life, and it sleeps
// while the root no longer holds what it needs (a rewritten root can let one go). Its numbers are
// here; its rules are engine/systems/namedRoots.ts.

export type NamedRootId = 'magma' | 'thunderwood' | 'chaos' | 'twin' | 'worldseed' | 'void' | 'emberheart' | 'marrow' | 'jadevine' | 'blackIron' | 'tidal' | 'steamVeil' | 'deepfrost' | 'mirrorLake' | 'witheredSpring' | 'thunderline' | 'primordial' | 'starfall' | 'karmicThread' | 'yellowSprings' | 'returningOrigin';

export interface NamedRootDef {
  id: NamedRootId;
  name: string;
  icon: string;
  /** What the root must hold, in words. */
  needs: string;
  /** The earliest realm it can be found and woken in. */
  realm: number;
  /** One line of what it is. */
  says: string;
  /** What it does once awake. */
  effect: string;
  /** What it costs or where it stops. */
  cost: string;
  /** The deed, in words, before it is found. */
  deed: string;
}

export const NAMED_ROOTS: NamedRootDef[] = [
  {
    id: 'magma',
    name: 'Magma Root',
    icon: '🌋',
    needs: 'Fire and Earth',
    realm: 3,
    says: 'Fire and earth in one root, run together until they flow like the earth’s own blood.',
    effect: 'Each forging batch in a row adds a step of heat, up to 5: forging runs 2% faster a step. In a fight, every 20 seconds, your next art or plain strike lets the heat out, 60% harder and 10% more for each step, and spends it.',
    cost: 'Heat cools a step for every 10 minutes the forge is cold.',
    deed: 'Hold Fire and Earth, raise the Dao of Magma to 3, and forge 30 batches, at Core Formation or later.',
  },
  {
    id: 'thunderwood',
    name: 'Thunderwood Root',
    icon: '🌩️',
    needs: 'Wood and Metal, or Lightning with the Dao of Wood at 3',
    realm: 3,
    says: 'Wood that has stood in heaven’s lightning and kept growing.',
    effect: 'Every storm you stand through charges up to 3 planted fields. Each charged field’s next harvest also gives Storm-Touched Bark, for a ward and a pill of its own.',
    cost: 'One charge a storm; a field holds one. The ward and pill stay under the storm-ward limit like any other.',
    deed: 'Hold Wood and Metal (or Lightning, with the Dao of Wood at 3) and stand through a storm at Core Formation or later with a field planted.',
  },
  {
    id: 'chaos',
    name: 'Chaos Root',
    icon: '🌌',
    needs: 'all five elements, each at purity 70',
    realm: 4,
    says: 'Five elements so evenly held that they stop pulling against each other and move as one, the way the world did before it was divided.',
    effect: 'Cultivation runs at a three-element root’s pace, not five. A method that asks for several elements, held whole, gains its full ×1.5 with none lost to balancing them. Binding the roots at a breakthrough costs 8 points, not 12. At the Heavenly Gates it weighs as a talent of 1.8, between Earth-Grade and Variant. Your five gifts stay as they are.',
    cost: 'Heaven notices: its storms strike you as they would any root, not a Pseudo Root’s lighter ones, and it takes one step of disfavour against you.',
    deed: 'Hold all five elements at purity 70 or more, at Nascent Soul or later: learn the Five Elements Primordial Sutra, settle three stages circulating it, and hunt the five phases in order, a Wood foe, then Fire, Earth, Metal and Water, each of your realm or the one below.',
  },
  {
    id: 'twin',
    name: 'Yin–Yang Twin Root',
    icon: '☯️',
    needs: 'Fire and Water',
    realm: 3,
    says: 'Fire and water held so that each feeds on the other’s turn, as yang gives way to yin.',
    effect: 'Changing between a fire method and a water method scatters none of your qi. Kept in balance, a full stage settles 25% faster; the Water and Fire Dual Canon is always in balance. Six hours on one side leans you to it: its methods cultivate 10% faster and the other side’s 10% slower, until two hours after you change.',
    cost: 'Lean too long and changing sides slows you for two hours.',
    deed: 'Hold Fire and Water and, at Core Formation or later, stabilize a level or settle a new realm once under a fire method and once under a water method.',
  },
  {
    id: 'worldseed',
    name: 'Worldseed Root',
    icon: '🌱',
    needs: 'any root',
    realm: 3,
    says: 'A root that has put a little of itself into a world it grew, and feels that world growing back.',
    effect: 'Bind one of your worlds grown to Habitable. Every two hours it sends you its region’s goods: 10 at Habitable, 20 Flourishing, 30 a Sanctuary.',
    cost: 'The bond takes one of your sanctuary places while it holds. One world at a time.',
    deed: 'At Core Formation or later, grow a world you lit to Habitable.',
  },
  {
    id: 'void',
    name: 'Void Root',
    icon: '🕳️',
    needs: 'any root',
    realm: 5,
    says: 'A root with an emptiness at its centre, which keeps what is poured into it.',
    effect: 'When you win a fight, a quarter of the qi you did not spend sinks into the void, up to one full bar. Your arts draw on it first, and an art paid from the void strikes 25% harder.',
    cost: 'Emptiness holds an element loosely: a method matching your root gives ×1.25, not ×1.5.',
    deed: 'At Spirit Severing or later, defeat the guardian at the bottom of the Sunken Sutra Library.',
  },
  {
    id: 'emberheart',
    name: 'Emberheart Root',
    icon: '🔥',
    needs: 'Fire',
    realm: 3,
    says: 'A fire root banked low and kept alive, like coals carried from one hearth to the next.',
    effect: 'Meditating under a fire method stokes your heat, up to 75 at a gentle or steady pace. Between 40 and 75 it gives +10% cultivation.',
    cost: 'Anything but fire meditation lets it cool. A forceful pace stokes it past 75 and out of the band; past 90 it overheats, and every minute adds turbulence until you let it cool.',
    deed: 'Hold Fire and, at Core Formation or later, brew 50 batches of pills whole and defeat the Blazing Salamander King.',
  },
  {
    id: 'marrow',
    name: 'Mountain Marrow Root',
    icon: '⛰️',
    needs: 'Earth',
    realm: 1,
    says: 'An earth root that sinks into whatever ground it stays on, and draws from it the longer it stays.',
    effect: 'Each hour you stay in one region adds a level, up to 5: +2% body tempering for each level, and +2% cultivation for each level while you are in seclusion.',
    cost: 'Each time you change region it loses a level.',
    deed: 'Hold Earth and, at Foundation Establishment or later, finish a term of seclusion.',
  },
  {
    id: 'jadevine',
    name: 'Jadevine Root',
    icon: '🌿',
    needs: 'Wood',
    realm: 1,
    says: 'A wood root that has grown into your fields, so what they give up feeds you too.',
    effect: 'Every harvest you bring in feeds your cultivation five minutes’ worth of qi.',
    cost: 'No more than 90 minutes’ worth a day.',
    deed: 'Hold Wood and, at Foundation Establishment or later, harvest the same crop 20 times.',
  },
  {
    id: 'blackIron',
    name: 'Black Iron Root',
    icon: '⛓️',
    needs: 'Metal',
    realm: 3,
    says: 'A metal root hammered by every blow it has taken, and harder for it.',
    effect: 'Every blow you take in Mountain stance is stored, up to 30% of your vitality. Your next art or plain strike spends it, up to 150% harder.',
    cost: 'With the Iron-Shell Tortoise awake, its stored strike and this one do not add: only the larger applies.',
    deed: 'Hold Metal and, at Core Formation or later, take 200 blows in Mountain stance.',
  },
  {
    id: 'tidal',
    name: 'Tidal Root',
    icon: '🌊',
    needs: 'Water',
    realm: 3,
    says: 'A water root that rises and falls with the moon, and has stopped fighting it.',
    effect: 'Your qi keeps a two-hour tide. Rising for an hour: +10% cultivation. Ebbing for an hour: turbulence settles 25% faster.',
    cost: 'It turns by the world’s time, whatever you are doing.',
    deed: 'Hold Water and, at Core Formation or later, meditate a full tide of two hours under the Moon-Tide Classic.',
  },
  {
    id: 'steamVeil',
    name: 'Steam Veil Root',
    icon: '♨️',
    needs: 'Fire and Water',
    realm: 3,
    says: 'Fire and water that meet in you as mist, and hide you in it.',
    effect: 'A fire art then a water art wraps you in steam: +15% evasion for 6 seconds. A water art then a fire art hardens it: 15% less damage taken for 6 seconds.',
    cost: 'It can wake once every 8 seconds.',
    deed: 'Hold Fire and Water and, at Core Formation or later, find the Steam reaction and win 20 fights in which you made it.',
  },
  {
    id: 'deepfrost',
    name: 'Deepfrost Root',
    icon: '🧊',
    needs: 'Water and Earth',
    realm: 3,
    says: 'Water held in earth so long it has frozen through, and the cold comes up through you.',
    effect: 'Every blow you take leaves a stack of frost on the foe. At 3 stacks its next attack is delayed by a quarter of its swing.',
    cost: 'Only blows that land build frost: one you dodge leaves none.',
    deed: 'Hold Water and Earth and, at Core Formation or later, defeat the Frostpeak Wyrm.',
  },
  {
    id: 'mirrorLake',
    name: 'Mirror Lake Root',
    icon: '🪞',
    needs: 'Water and Metal',
    realm: 4,
    says: 'Still water over polished metal: whatever strikes it, it shows back, and remembers.',
    effect: 'A foe you have beaten before strikes you 10% lighter, since you have seen its blows; a boss or named foe, 15% lighter.',
    cost: 'Nothing against a foe new to you.',
    deed: 'Hold Water and Metal and, at Nascent Soul or later, beat a boss or named foe you have beaten before, 5 times.',
  },
  {
    id: 'witheredSpring',
    name: 'Withered Spring Root',
    icon: '🍂',
    needs: 'Wood',
    realm: 3,
    says: 'A wood root that has nearly died and come back, and keeps what overflows.',
    effect: 'A quarter of the healing that spills past full vitality in a fight is kept. When you win, it feeds your cultivation: a full bar kept is twenty minutes’ worth of qi.',
    cost: 'No more than 90 minutes’ worth a day.',
    deed: 'Hold Wood and, at Core Formation or later, win a fight after falling below 15% vitality in it.',
  },
  {
    id: 'thunderline',
    name: 'Thunderline Root',
    icon: '⚡',
    needs: 'Metal and Wood, or Lightning with the Dao of Wind at 3, or Wind with the Dao of Lightning at 3',
    realm: 3,
    says: 'A root that runs like the line between a storm and the ground: every change of direction quickens it.',
    effect: 'Alternating metal and wood arts, whatever your root, builds momentum, up to 5: each step makes your element arts 5% stronger.',
    cost: 'Casting the same element twice in a row loses a step.',
    deed: 'Hold the elements above and, at Core Formation or later, defeat the Thunder Roc.',
  },
  {
    id: 'primordial',
    name: 'Primordial Five-Phase Root',
    icon: '🌀',
    needs: 'all five elements',
    realm: 4,
    says: 'Five elements that remember the order the world made them in, and turn in it.',
    effect: 'Each element art of an element not yet cast in the cycle grows the cycle a step: 8% stronger a step. Once four elements have answered, the next element art closes it, 40% harder, and a new cycle begins.',
    cost: 'An element cast again adds no step, so the cycle asks for four elements on your belt.',
    deed: 'Hold all five elements and, at Nascent Soul or later, close the cycle in one fight: element arts of four different elements, then one more.',
  },
  {
    id: 'starfall',
    name: 'Starfall Root',
    icon: '🌠',
    needs: 'any root',
    realm: 3,
    says: 'A root that has looked up long enough for the stars to look back.',
    effect: 'Choose one constellation: the mansions you have attuned in it give 50% more.',
    cost: 'Turning to another constellation takes a day before its stars answer.',
    deed: 'At Core Formation or later, attune one mansion to rank 3.',
  },
  {
    id: 'karmicThread',
    name: 'Karmic Thread Root',
    icon: '🧵',
    needs: 'any root',
    realm: 1,
    says: 'A root that feels every promise you make as a thread tied through it.',
    effect: 'Each ask from a companion you answer in time is a thread kept: +10% cultivation for a day.',
    cost: 'Each ask you let pass is a thread broken: 5% slower cultivation until your karma next rises.',
    deed: 'At Foundation Establishment or later, answer a companion’s ask before its time runs out.',
  },
  {
    id: 'yellowSprings',
    name: 'Yellow Springs Root',
    icon: '🪦',
    needs: 'any root',
    realm: 4,
    says: 'A root that runs down to where the dead drink, and has come back up.',
    effect: 'Each undead foe you kill and each of your own graves you open adds a stack, up to 10: +2% attack and +2% soul defence a stack.',
    cost: 'The stacks are this life’s; they start again in the next.',
    deed: 'At Nascent Soul or later, open the grave of one of your past lives.',
  },
  {
    id: 'returningOrigin',
    name: 'Returning Origin Root',
    icon: '🔁',
    needs: 'any root',
    realm: 3,
    says: 'A root that remembers an element it held in a life before this one.',
    effect: 'Choose one element you held at Nascent Soul in a former life: methods of that element match you at ×1.25.',
    cost: 'It counts for matching methods only: no gift, purity or pace of its own. One element at a time.',
    deed: 'In a second life or later, reach Core Formation with a root that lacks an element you held at Nascent Soul in a former life.',
  },
];

export const NAMED_ROOT_BY_ID: Record<NamedRootId, NamedRootDef> = Object.fromEntries(NAMED_ROOTS.map((r) => [r.id, r])) as Record<NamedRootId, NamedRootDef>;

export const isNamedRootId = (id: unknown): id is NamedRootId => typeof id === 'string' && id in NAMED_ROOT_BY_ID;

// ── Magma ────────────────────────────────────────────────────────────────────────────────────────

export const MAGMA_DAO_LEVEL = 3;
export const MAGMA_BATCHES = 30;
export const MAGMA_MAX_HEAT = 5;
/** Forging speed per step of heat, %. */
export const MAGMA_SPEED_PER_HEAT = 2;
/** World seconds a cold forge takes to lose one step. */
export const MAGMA_COOL_SEC = 600;
/** The release: a plain strike this much harder, and this much more per step of heat. */
export const MAGMA_RELEASE_MULT = 1.6;
export const MAGMA_RELEASE_PER_HEAT = 0.1;
export const MAGMA_RELEASE_COOLDOWN_SEC = 20;

// ── Thunderwood ──────────────────────────────────────────────────────────────────────────────────

export const THUNDERWOOD_WOOD_DAO = 3;
/** Fields a storm charges. */
export const THUNDERWOOD_FIELDS = 3;
export const STORM_BARK = 'storm_touched_bark';
/** Bark from one charged field. */
export const STORM_BARK_YIELD: [number, number] = [1, 2];

export const NAMED_ROOT_ITEMS: ItemDef[] = [
  {
    id: STORM_BARK,
    name: 'Storm-Touched Bark',
    category: 'herb',
    icon: '🪵',
    sellPrice: 160,
    description: 'From a field a Thunderwood Root charged in heaven’s lightning. It hums when it is cut.',
  },
  {
    id: 'storm_bark_pill',
    name: 'Storm-Bark Pill',
    category: 'pill',
    icon: '🌩️',
    sellPrice: 900,
    description: 'Storm-touched bark boiled down with ginseng: the meridians remember the lightning that grew it. (+30% tribulation resistance for 60 min)',
    pill: { toxicity: 12, buff: { id: 'stormBark', name: 'Storm Bark', modifiers: [{ key: 'tribulationResistPct', value: 30 }], durationSec: 3600 } },
  },
  {
    id: 'stormwood_ward_talisman',
    name: 'Stormwood Ward',
    category: 'talisman',
    icon: '🪬',
    sellPrice: 600,
    description: 'Use: +15% tribulation resistance for 60 minutes. Written on paper laid over storm-touched bark.',
    talisman: { buff: { id: 'stormwoodWard', name: 'Stormwood Ward', modifiers: [{ key: 'tribulationResistPct', value: 15 }], durationSec: 3600 } },
  },
];

/** The two recipes the bark teaches, found with the first of it and kept for every life (legacy.hiddenFound). */
export const NAMED_ROOT_ACTIONS: SkillActionDef[] = [
  {
    id: 'brew_storm_bark_pill', skill: 'alchemy', name: 'Storm-Bark Pill', icon: '🌩️', level: 50, intervalSec: 12, xp: 200, realmReq: 3, hidden: true,
    inputs: [{ itemId: STORM_BARK, qty: 2 }, { itemId: 'jade_ginseng', qty: 2 }],
    outputs: [{ itemId: 'storm_bark_pill', qty: 1 }],
  },
  {
    id: 'ins_stormwood_ward', skill: 'talismans', name: 'Stormwood Ward', icon: '🪬', level: 48, intervalSec: 10, xp: 160, realmReq: 3, hidden: true,
    inputs: [{ itemId: STORM_BARK, qty: 1 }, { itemId: 'cloud_paper', qty: 2 }, { itemId: 'spirit_ink', qty: 2 }],
    outputs: [{ itemId: 'stormwood_ward_talisman', qty: 1 }],
  },
];

// ── Chaos ────────────────────────────────────────────────────────────────────────────────────────

/** The purity every element must reach, to find and to wake it. */
export const CHAOS_PURITY = 70;
/** The Harmony manual it is found through (data/manuals.ts), and the stages to settle circulating it. */
export const CHAOS_SUTRA = 'fiveElementsPrimordialSutra';
export const CHAOS_STAGES = 3;
/** Awake, it cultivates at the pace of this many roots, binds them at a breakthrough as this many, and weighs as this talent. */
export const CHAOS_PACE_ROOTS = 3;
export const CHAOS_TALENT = 1.8;
/** Its storms: a Pseudo Root's 0.8 becomes an ordinary root's 1 (data/roots.ts, tribulationMult). */
export const CHAOS_STORM_MULT = 1;
/** The five phases, hunted in the generating order. */
export const FIVE_PHASES: BaseElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];

/**
 * Tempering: circulating the Five Elements Sutra with every element held raises the weakest element's
 * purity one point every TEMPER_SEC of meditation, up to TEMPER_CAP. It is how a Pseudo Root's lowest
 * element reaches CHAOS_PURITY; the cap keeps it short of a born single root's best.
 */
export const TEMPER_SEC = 600;
export const TEMPER_CAP = 85;

// ── Yin–Yang Twin ────────────────────────────────────────────────────────────────────────────────

/** Meditation on one side before it leans, and how long a lean holds after changing sides. */
export const TWIN_LEAN_SEC = 6 * 3600;
export const TWIN_LEAN_HOLD_SEC = 2 * 3600;
export const TWIN_LEAN_PCT = 10;
export const TWIN_BALANCE_STABILITY_PCT = 25;
/** The method that is both sides at once (data/manuals.ts). */
export const TWIN_CANON = 'waterFireDualCanon';

// ── Worldseed ────────────────────────────────────────────────────────────────────────────────────

/** The world stage it is found at and binds from (data/worldGrowth.ts, WORLD_STAGES: Habitable). */
export const WORLDSEED_STAGE = 2;
export const WORLDSEED_EVERY_SEC = 2 * 3600;
/** Goods each delivery by stage (Habitable, Flourishing, Sanctuary), and at most this many deliveries waiting. */
export const WORLDSEED_QTY: Record<number, number> = { 2: 10, 3: 20, 4: 30 };
export const WORLDSEED_STORE = 12;

// ── Void ─────────────────────────────────────────────────────────────────────────────────────────

/** The secret realm whose guardian finds it (data/secretRealms.ts). */
export const VOID_REALM = 'sunkenSutraLibrary';
/** The share of unspent qi a won fight banks, up to one full bar. */
export const VOID_BANK_SHARE = 0.25;
/** What a method matching the root gives with a Void Root awake, in place of ×1.5. */
export const VOID_MATCH_MULT = 1.25;
/** An art paid from the void strikes this much harder, %. */
export const VOID_ART_PCT = 25;

// ── Emberheart ───────────────────────────────────────────────────────────────────────────────────

export const EMBER_BATCHES = 50;
export const EMBER_FOE = 'salamanderKing';
export const EMBER_MAX = 100;
/** Seconds of fire meditation a point of heat takes, and seconds of anything else a point takes to cool. */
export const EMBER_RISE_SEC = 90;
export const EMBER_COOL_SEC = 60;
/** The band that gives, and where it overheats. */
export const EMBER_BAND: [number, number] = [40, 75];
export const EMBER_OVERHEAT = 90;
export const EMBER_CULTIVATION_PCT = 10;
/** Turbulence a minute past EMBER_OVERHEAT. */
export const EMBER_TURBULENCE_PER_MIN = 2;

// ── Mountain Marrow ──────────────────────────────────────────────────────────────────────────────

export const MARROW_LEVEL_SEC = 3600;
export const MARROW_MAX = 5;
export const MARROW_PCT = 2;

// ── Jadevine ─────────────────────────────────────────────────────────────────────────────────────

export const JADEVINE_HARVESTS = 20;
/** Seconds of cultivation a harvest feeds, and at most this many a day (86,400 world seconds). */
export const JADEVINE_SEC = 300;
export const JADEVINE_DAY_CAP_SEC = 5400;

// ── Black Iron ───────────────────────────────────────────────────────────────────────────────────

export const IRON_BLOWS = 200;
/** Stored at most this share of vitality; the strike is 1 + IRON_POWER × the share stored. */
export const IRON_CAP = 0.3;
export const IRON_POWER = 5;

// ── Tidal ────────────────────────────────────────────────────────────────────────────────────────

export const TIDE_MANUAL = 'moonTideClassic';
/** A whole tide: rising for half, ebbing for half. */
export const TIDE_SEC = 2 * 3600;
export const TIDE_RISING_PCT = 10;
export const TIDE_EBBING_PCT = 25;

// ── Steam Veil ───────────────────────────────────────────────────────────────────────────────────

export const STEAM_WINS = 20;
export const VEIL_EVASION_PCT = 15;
export const VEIL_EVASION_SEC = 6;
export const VEIL_GUARD_PCT = 15;
export const VEIL_GUARD_SEC = 6;
export const VEIL_COOLDOWN_SEC = 8;

// ── Deepfrost ────────────────────────────────────────────────────────────────────────────────────

export const FROST_FOE = 'frostWyrm';
export const FROST_STACKS = 3;
/** The share of its attack interval the foe's next blow is put back. */
export const FROST_SLOW = 0.25;

// ── Mirror Lake ──────────────────────────────────────────────────────────────────────────────────

export const MIRROR_WINS = 5;
export const MIRROR_PCT = 10;
/** A boss or named foe beaten before: its blows this much lighter. */
export const MIRROR_BOSS_PCT = 15;

// ── Withered Spring ──────────────────────────────────────────────────────────────────────────────

export const SPRING_LOW = 0.15;
export const SPRING_KEEP = 0.25;
/** Seconds of cultivation a full bar of vitality kept is worth, and at most this many a day. */
export const SPRING_SEC_PER_BAR = 1200;
export const SPRING_DAY_CAP_SEC = 5400;

// ── Thunderline ──────────────────────────────────────────────────────────────────────────────────

export const THUNDERLINE_FOE = 'thunderEagle';
export const THUNDERLINE_DAO = 3;
export const MOMENTUM_MAX = 5;
export const MOMENTUM_PCT = 5;

// ── Primordial Five-Phase ────────────────────────────────────────────────────────────────────────

export const PRIMAL_STEP_PCT = 8;
export const PRIMAL_CYCLE_PCT = 40;
/** Elements that answer before the next element art closes the cycle. */
export const PRIMAL_ELEMENTS = 4;

// ── Starfall ─────────────────────────────────────────────────────────────────────────────────────

export const STARFALL_RANK = 3;
/** The chosen constellation's mansions give this share again. */
export const STARFALL_SHARE = 0.5;
export const STAR_SWITCH_SEC = 24 * 3600;

// ── Karmic Thread ────────────────────────────────────────────────────────────────────────────────

export const THREAD_KEPT_SEC = 24 * 3600;
export const THREAD_KEPT_PCT = 10;
export const THREAD_BROKEN_PCT = 5;

// ── Yellow Springs ───────────────────────────────────────────────────────────────────────────────

export const YELLOW_MAX = 10;
export const YELLOW_PCT = 2;

// ── Returning Origin ─────────────────────────────────────────────────────────────────────────────

export const ORIGIN_MATCH_MULT = 1.25;
