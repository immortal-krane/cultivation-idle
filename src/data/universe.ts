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
  /** Dao Fragments offered to begin it. */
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
  return realm > UNIVERSE_REALM ? Math.ceil((realm - UNIVERSE_REALM) / 2) : 0;
}

export const EPOCH_BY_ID = Object.fromEntries(EPOCHS.map((e) => [e.id, e])) as Record<string, EpochDef>;
