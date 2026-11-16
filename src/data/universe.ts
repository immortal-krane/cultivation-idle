import type { DaoId } from './daos';
import type { Modifier } from './types';

// Beyond Dao Ancestor (roadmap stage 13): forge a universe of your own, in nine epochs of genesis,
// from the first light to sects rising in it. The owner's rules (2026-10-30): about a month for all
// nine at Dao Ancestor; each epoch's bonus noticeable but not huge, about +35% spread over the nine;
// and one universe across every life, kept through rebirth, its bonuses yours from birth in every
// life after. Run in engine/systems/universe.ts.
//
// An epoch is begun by understanding (levels in its own Daos) and by Dao Fragments, takes shape as
// you cultivate, and when it is whole you choose how it formed: one of three shapes, each a
// different bonus. The universe is the game's, not the story's: it tells no part of the story.

/** The realm the universe opens at: Dao Ancestor. */
export const UNIVERSE_REALM = 17;

export interface UniverseShape {
  id: string;
  name: string;
  description: string;
  modifiers: Modifier[];
}

export interface EpochDef {
  id: string;
  name: string;
  han: string;
  description: string;
  /** The Daos it asks for, and the sum of your levels in them it needs to begin. */
  daos: DaoId[];
  levels: number;
  /** What is offered to begin it: Dao Fragments for the first universe, shards of chaos law for the second. */
  fragments: number;
  /** Hours of cultivation it takes to shape. */
  hours: number;
  shapes: [UniverseShape, UniverseShape, UniverseShape];
}

/** Hours to shape the first epoch, and how much longer each after it takes. About 34 days in all. */
const BASE_HOURS = 60;
const MORE_HOURS = 8;
const hoursOf = (i: number) => BASE_HOURS + MORE_HOURS * i;

const shape = (id: string, name: string, description: string, ...modifiers: Modifier[]): UniverseShape => ({ id, name, description, modifiers });

export const EPOCHS: EpochDef[] = [
  {
    id: 'firstLight', name: 'First Light', han: '光',
    description: 'Nothing, and then a light in it. Everything after begins here.',
    daos: ['light', 'origin', 'primordial', 'creation'], levels: 12, fragments: 3, hours: hoursOf(0),
    shapes: [
      shape('whiteSun', 'A white dawn', 'The light came all at once, and everything since has been quick.', { key: 'cultivationPct', value: 4 }),
      shape('slowDawn', 'A slow dawn', 'The light came a little at a time, and was understood as it came.', { key: 'insightPct', value: 5 }),
      shape('innerLight', 'A light from within', 'The light did not shine on the world: the world shone.', { key: 'soulDefensePct', value: 5 }),
    ],
  },
  {
    id: 'heavenEarth', name: 'Heaven and Earth Divided', han: '分',
    description: 'The light rises and the dark settles, and there is an above and a below.',
    daos: ['heaven', 'yin', 'yang', 'taiji', 'space', 'world'], levels: 15, fragments: 4, hours: hoursOf(1),
    shapes: [
      shape('highHeaven', 'A high heaven', 'The sky was set far above the earth, and the climb is long but clear.', { key: 'breakthroughChance', value: 3 }),
      shape('deepEarth', 'A deep earth', 'The ground was laid thick, and stands under anything.', { key: 'maxHpPct', value: 4 }),
      shape('balancedSplit', 'An even parting', 'Neither above nor below took more than its share.', { key: 'stabilityPct', value: 5 }),
    ],
  },
  {
    id: 'turningSky', name: 'The Turning Sky', han: '辰',
    description: 'Sun, moon and stars are hung, and begin to turn. There is time now, and days.',
    daos: ['sun', 'moon', 'star', 'constellation', 'celestialCycle', 'time', 'gravity'], levels: 18, fragments: 5, hours: hoursOf(2),
    shapes: [
      shape('longDays', 'Long days', 'The sun lingers, and a day holds more than it should.', { key: 'skillSpeedPct', value: 4 }),
      shape('brightNights', 'Bright nights', 'The moon is large and the stars close, and the dark is never empty.', { key: 'cultivationPct', value: 3 }),
      shape('kindStars', 'Kind stars', 'The stars were set where they would be lucky for whoever looked up.', { key: 'luckFlat', value: 3 }),
    ],
  },
  {
    id: 'fiveElements', name: 'The Five Phases', han: '行',
    description: 'Metal, wood, water, fire and earth are named, and each begins to make and unmake the next.',
    daos: ['metal', 'wood', 'water', 'fire', 'earth'], levels: 21, fragments: 6, hours: hoursOf(3),
    shapes: [
      shape('generating', 'The generating cycle first', 'Each phase was made to feed the next before it was made to fight it.', { key: 'hpRegenPct', value: 5 }),
      shape('overcoming', 'The overcoming cycle first', 'Each phase was made to master another, and the world learned to fight.', { key: 'attackPct', value: 4 }),
      shape('restingPhases', 'The phases at rest', 'They were set side by side and left to find their own way.', { key: 'gatherYieldPct', value: 5 }),
    ],
  },
  {
    id: 'mountainsSeas', name: 'Mountains and Seas', han: '山',
    description: 'The earth is raised into mountains and the waters gathered into seas, and weather walks between them.',
    daos: ['stone', 'sand', 'magma', 'crystal', 'cloud', 'rain', 'mist', 'snow', 'ice', 'wind', 'lightning'], levels: 24, fragments: 7, hours: hoursOf(4),
    shapes: [
      shape('tallPeaks', 'Tall peaks', 'Mountains that touch the sky, with veins of ore in every one.', { key: 'physiquePct', value: 4 }),
      shape('wideSeas', 'Wide seas', 'Seas without a far shore, and qi in every wave.', { key: 'maxQiPct', value: 5 }),
      shape('wildWeather', 'Wild weather', 'Storms that never quite settle, and lightning that knows its way.', { key: 'tribulationResistPct', value: 4 }),
    ],
  },
  {
    id: 'firstLife', name: 'The First Life', han: '生',
    description: 'Something grows, and then something dies, and the wheel that joins them begins to turn.',
    daos: ['life', 'death', 'samsara', 'eternity', 'oblivion'], levels: 27, fragments: 8, hours: hoursOf(5),
    shapes: [
      shape('evergreen', 'An evergreen world', 'Life outran death from the start, and still does.', { key: 'lifespanFlat', value: 40 }),
      shape('turningWheel', 'A turning wheel', 'Nothing ends that does not come back, and a little wiser.', { key: 'insightPct', value: 4 }),
      shape('fierceGrowth', 'Fierce growth', 'Everything that lived fought to, and grew strong for it.', { key: 'maxHpPct', value: 4 }),
    ],
  },
  {
    id: 'beastsMortals', name: 'Beasts and Mortals', han: '人',
    description: 'Beasts walk the mountains, and then, in a valley, someone who is not a beast looks up.',
    daos: ['beastTaming', 'blood', 'strength', 'emotion', 'desire', 'fate'], levels: 30, fragments: 9, hours: hoursOf(6),
    shapes: [
      shape('beastKings', 'The age of beasts', 'The beasts were given the world first, and mortals learned from them.', { key: 'lootChancePct', value: 5 }),
      shape('warmHearts', 'Warm hearts', 'The first mortals were made to care for one another.', { key: 'heartDemonResist', value: 5 }),
      shape('stubbornMortals', 'Stubborn mortals', 'The first mortals were made to want, and would not stop.', { key: 'luckFlat', value: 3 }),
    ],
  },
  {
    id: 'breathingQi', name: 'Mortals Breathing Qi', han: '气',
    description: 'One of them sits very still, and breathes in, and something more than air comes with it.',
    daos: ['wisdom', 'truth', 'fortune', 'karma', 'dream', 'illusion', 'balance', 'order', 'chaos'], levels: 33, fragments: 10, hours: hoursOf(7),
    shapes: [
      shape('easyQi', 'Thick qi', 'Qi lay thick on the world, and anyone could breathe it.', { key: 'cultivationPct', value: 4 }),
      shape('hardQi', 'Hard-won qi', 'Qi was thin, and those who learned to draw it learned everything.', { key: 'insightPct', value: 4 }),
      shape('fatedQi', 'Fated qi', 'Qi went to those it chose, and they were lucky ever after.', { key: 'opportunityChancePct', value: 5 }),
    ],
  },
  {
    id: 'sectsRising', name: 'Sects Rising', han: '宗',
    description: 'The first cultivators teach the second, and the second build a gate, and there is a sect.',
    daos: ['sword', 'saber', 'spear', 'bow', 'staff', 'fist', 'palm', 'shield', 'alchemy', 'forging', 'formation', 'talisman', 'medicine'], levels: 36, fragments: 12, hours: hoursOf(8),
    shapes: [
      shape('martialSects', 'Martial sects', 'The first sects taught the sword before anything else.', { key: 'attackPct', value: 4 }),
      shape('craftSects', 'Artisan sects', 'The first sects kept furnaces before they kept armies.', { key: 'skillXpPct', value: 5 }),
      shape('openSects', 'Open gates', 'The first sects turned nobody away.', { key: 'pathXpPct', value: 5 }),
    ],
  },
];

/**
 * The universe is the road past Dao Ancestor (the owner's choice, 2026-10-30): each realm beyond it
 * asks for so many epochs of your universe forged, one for Dao Sovereign, nine by the Nameless One.
 */
export function epochsToEnter(realm: number): number {
  return realm > UNIVERSE_REALM ? Math.min(9, Math.ceil((realm - UNIVERSE_REALM) / 2)) : 0;
}

/**
 * A second universe (Origin Emperor's own, the owner's plan of 2026-10-30): made beside the first,
 * with epochs of its own, begun with shards of chaos law instead of Dao Fragments. Kept in the
 * legacy like the first, through every life.
 */
export const SECOND_UNIVERSE_REALM = 31;

const SECOND_HOURS = 48;
const secondHours = (i: number) => SECOND_HOURS + MORE_HOURS * i;

export const SECOND_EPOCHS: EpochDef[] = [
  {
    id: 'twoSuns', name: 'Two Suns', han: '昼',
    description: 'You begin again, and this time there are two lights, and never a whole night.',
    daos: ['sun', 'light', 'yang', 'fire'], levels: 30, fragments: 2, hours: secondHours(0),
    shapes: [
      shape('twinDawns', 'Twin dawns', 'Both suns rise at once, and every day starts twice.', { key: 'cultivationPct', value: 5 }),
      shape('endlessNoon', 'An endless noon', 'The suns take turns, and the work of the day never has to stop.', { key: 'skillSpeedPct', value: 5 }),
      shape('noShadows', 'A world without shadows', 'Nothing can hide from two suns, least of all a weakness.', { key: 'critChancePct', value: 3 }),
    ],
  },
  {
    id: 'seasAbove', name: 'Seas Above the Sky', han: '海',
    description: 'The waters are hung overhead and the land lies open beneath them, and the rain falls up.',
    daos: ['water', 'cloud', 'rain', 'space', 'gravity'], levels: 32, fragments: 3, hours: secondHours(1),
    shapes: [
      shape('tidesOverhead', 'Tides overhead', 'The seas above pull at everything below, qi most of all.', { key: 'maxQiPct', value: 6 }),
      shape('risingRain', 'Rising rain', 'The rain falls up, and takes every hurt with it.', { key: 'hpRegenPct', value: 6 }),
      shape('stillDepths', 'Still depths', 'The seas above never storm, and minds beneath them settle.', { key: 'stabilityPct', value: 6 }),
    ],
  },
  {
    id: 'timeBackwards', name: 'Time Running Backwards', han: '溯',
    description: 'Days begin at dusk and end at dawn, and the old grow young toward the start of things.',
    daos: ['time', 'spacetime', 'eternity', 'samsara', 'celestialCycle'], levels: 34, fragments: 4, hours: secondHours(2),
    shapes: [
      shape('rememberedFuture', 'A remembered future', 'Everyone there remembers tomorrow, and meets it ready.', { key: 'opportunityChancePct', value: 6 }),
      shape('unlearning', 'Understanding first', 'Things are understood before they happen, and learned before they are taught.', { key: 'insightPct', value: 5 }),
      shape('longYesterday', 'A long yesterday', 'Every step is taken once already, so none of them is taken wrong.', { key: 'breakthroughChance', value: 3 }),
    ],
  },
  {
    id: 'lawsOfYourHand', name: 'Laws in Your Own Hand', han: '律',
    description: 'You write the laws of this one yourself, all of them, in your own hand.',
    daos: ['order', 'truth', 'karma', 'fate', 'balance'], levels: 36, fragments: 5, hours: secondHours(3),
    shapes: [
      shape('justLaws', 'Just laws', 'Every wrong is answered, and nothing gnaws at a heart for long.', { key: 'heartDemonResist', value: 6 }),
      shape('strictLaws', 'Strict laws', 'Even the lightning keeps to the letter.', { key: 'tribulationResistPct', value: 5 }),
      shape('kindLaws', 'Kind laws', 'Every law leaves room for good luck.', { key: 'luckFlat', value: 4 }),
    ],
  },
  {
    id: 'peopleWhoRemember', name: 'A People Who Remember', han: '忆',
    description: 'Its people are born remembering who made them, and build you temples before they build homes.',
    daos: ['emotion', 'dream', 'wisdom', 'life', 'fortune'], levels: 38, fragments: 6, hours: secondHours(4),
    shapes: [
      shape('templeCities', 'Temple cities', 'Every city is a temple, and every prayer is qi sent up to you.', { key: 'cultivationPct', value: 5 }),
      shape('scholarPeople', 'A people of scholars', 'They write down everything you ever did, and learn from it.', { key: 'skillXpPct', value: 6 }),
      shape('warriorPeople', 'A people of warriors', 'They train for a war you might one day call them to.', { key: 'attackPct', value: 5 }),
    ],
  },
  {
    id: 'worldWithoutChaos', name: 'A World Without Chaos', han: '定',
    description: 'At its edge there is no chaos, only more of the world, and nothing in it is ever unmade.',
    daos: ['origin', 'primordial', 'creation', 'destruction', 'void', 'infinity'], levels: 40, fragments: 7, hours: secondHours(5),
    shapes: [
      shape('settledWorld', 'A settled world', 'Nothing in it ever breaks, least of all its maker.', { key: 'maxHpPct', value: 5 }),
      shape('boundlessWorld', 'A boundless world', 'It goes on for ever, and so does everything in it to gather.', { key: 'gatherYieldPct', value: 6 }),
      shape('everlastingWorld', 'An everlasting world', 'It will never end, and every road in it can be walked all the way.', { key: 'pathXpPct', value: 6 }),
    ],
  },
];

export type UniverseKey = 'first' | 'second';

/** The two universes: the realm each is made from, its epochs, and what each epoch is begun with. */
export const UNIVERSES: Record<UniverseKey, { name: string; realm: number; epochs: EpochDef[]; offering: string }> = {
  first: { name: 'Your universe', realm: UNIVERSE_REALM, epochs: EPOCHS, offering: 'dao_fragment' },
  second: { name: 'Your second universe', realm: SECOND_UNIVERSE_REALM, epochs: SECOND_EPOCHS, offering: 'law_shard' },
};

export const EPOCH_BY_ID = Object.fromEntries([...EPOCHS, ...SECOND_EPOCHS].map((e) => [e.id, e])) as Record<string, EpochDef>;

// ── The Three Thousand Daos (O_foR_LiL_olD; the owner's list, 2026-11-06) ───

/** A whole world holds this many Daos: the game's own, each of them once it stands at Unity, and the small Daos. */
export const MYRIAD_DAOS_TOTAL = 3000;
/** How many of them are small Daos (data/smallDaos.ts): 2,918 until the Whip and the Fan became Daos of the game's own (stage 42). */
export const SMALL_DAOS_TOTAL = 2916;
/** What brings the small ones: every epoch formed, every realm past Dao Ancestor, and all the Daos at Unity between them. */
export const MYRIAD_PER_EPOCH = 100;
export const MYRIAD_PER_REALM = 30;
export const MYRIAD_FROM_UNITY = 698;
/** What they add, for every so many. +15% at the whole three thousand. */
export const MYRIAD_BONUS_EVERY = 100;
export const MYRIAD_BONUS_PCT = 0.5;
