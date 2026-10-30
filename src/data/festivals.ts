import type { FurnitureKind } from './abodeRooms';
import type { ItemDef, Modifier } from './types';

// Festivals of the calendar (roadmap stage 10). Nine of the old festivals, on their real dates in
// the player's own time zone: each runs about a week, and while it lasts a secret realm opens that
// opens at no other time, every restaurant serves its dish, and there is a rite to keep once a day.
// Beating the festival's guardian the first time gives its keepsake, a piece for the abode.
//
// The lunar dates are a table, not a sum. The browsers' own Chinese calendar (Intl, ICU) is a day
// out whenever a new moon falls just before midnight in Beijing: it puts the New Year of 2027 on
// 7 February and of 2030 on 2 February, which are 6 and 3 February. These were checked against
// published calendars; festivals.test.ts fails two years before the table runs out.

export type FestivalId = 'spring' | 'lantern' | 'qingming' | 'dragonBoat' | 'qixi' | 'ghost' | 'midAutumn' | 'doubleNinth' | 'solstice';

export type RiteKind = 'firecrackers' | 'riddles' | 'graves' | 'race' | 'bridge' | 'lanterns' | 'moon' | 'heights' | 'dumplings';

export interface FestivalDef {
  id: FestivalId;
  name: string;
  /** Its character, for the seal on its card. */
  han: string;
  icon: string;
  /** When it falls, in the old calendar's words. */
  when: string;
  description: string;
  /** Days it starts before its date and runs after it. */
  before: number;
  after: number;
  rite: { kind: RiteKind; name: string; button: string; description: string };
  food: { itemId: string; name: string; icon: string; description: string; buff: { name: string; modifiers: Modifier[]; durationSec: number } };
  keepsake: { kind: FurnitureKind; itemId: string; name: string; icon: string; bonus: Modifier[]; description: string };
  realm: { name: string; icon: string; description: string; guardian: { name: string; icon: string; description: string } };
}

const HOUR = 3600;

export const FESTIVALS: FestivalDef[] = [
  {
    id: 'spring', name: 'Spring Festival', han: '春', icon: '🧨', when: 'the first day of the first moon',
    description: 'The New Year. Red paper on every door, firecrackers at midnight, and the old beast Nian driven back into the mountains for another year.',
    before: 1, after: 5,
    rite: { kind: 'firecrackers', name: 'Light the firecrackers', button: 'Light them', description: 'Noise and red paper keep the Nian away; your elders press a red envelope into your hands.' },
    food: {
      itemId: 'fest_niangao', name: 'New Year Cake', icon: '🍘', description: 'Sticky rice cake, eaten so the year climbs a little higher than the last.',
      buff: { name: 'A Year Climbing Higher', modifiers: [{ key: 'luckFlat', value: 3 }], durationSec: HOUR },
    },
    keepsake: { kind: 'couplets', itemId: 'furn_couplets', name: 'Spring couplets', icon: '🧧', bonus: [{ key: 'luckFlat', value: 2 }], description: 'Two red scrolls in gold ink, one for each side of a door. The brush that wrote them belonged to someone lucky.' },
    realm: {
      name: 'Nian’s Den', icon: '🧨', description: 'The cave the Year Beast sleeps in for the other three hundred and sixty days. It is awake now, and hungry.',
      guardian: { name: 'Nian, the Year Beast', icon: '🦁', description: 'Horned, maned and afraid of exactly two things: the colour red and loud noises.' },
    },
  },
  {
    id: 'lantern', name: 'Lantern Festival', han: '灯', icon: '🏮', when: 'the fifteenth day of the first moon',
    description: 'The first full moon of the year closes the New Year. Every street hangs lanterns, and every lantern carries a riddle.',
    before: 3, after: 3,
    rite: { kind: 'riddles', name: 'Guess the lantern riddles', button: 'Read a lantern', description: 'Three riddles a day, written on the lanterns along the street. Guess right and the lantern-keeper pays you.' },
    food: {
      itemId: 'fest_tangyuan', name: 'Sweet Rice Dumplings', icon: '🍡', description: 'Round dumplings of glutinous rice in syrup, round as the moon and as a family gathered.',
      buff: { name: 'Round as the Moon', modifiers: [{ key: 'insightPct', value: 10 }], durationSec: HOUR },
    },
    keepsake: { kind: 'riddleLantern', itemId: 'furn_riddleLantern', name: 'Riddle lantern', icon: '🏮', bonus: [{ key: 'insightPct', value: 3 }], description: 'A paper lantern with a riddle on each of its six faces. Nobody has guessed the sixth.' },
    realm: {
      name: 'Lantern Market Below', icon: '🏮', description: 'Under the lantern street runs a second street, lit by lanterns nobody hung, where the stalls sell things that should not be for sale.',
      guardian: { name: 'The Lantern Thief', icon: '🦊', description: 'A fox spirit with a tail for every lantern it has stolen. It has a great many tails.' },
    },
  },
  {
    id: 'qingming', name: 'Qingming', han: '清', icon: '🌿', when: 'the Clear and Bright solar term',
    description: 'The day for sweeping the graves of those who came before, and for walking out into the green of spring after.',
    before: 3, after: 3,
    rite: { kind: 'graves', name: 'Sweep the graves', button: 'Sweep them', description: 'Tend the graves of those who came before you, and of the lives you lived before this one. A steady heart is the gift.' },
    food: {
      itemId: 'fest_qingtuan', name: 'Green Mugwort Dumplings', icon: '🟢', description: 'Rice dumplings coloured with mugwort and filled with sweet bean paste. They taste of the hillside.',
      buff: { name: 'Green of the Hillside', modifiers: [{ key: 'hpRegenPct', value: 20 }], durationSec: HOUR },
    },
    keepsake: { kind: 'willowVase', itemId: 'furn_willowVase', name: 'Willow in a vase', icon: '🌿', bonus: [{ key: 'heartDemonResist', value: 3 }], description: 'Willow is hung by the door at Qingming to keep wandering spirits out. This sprig has kept a great many out.' },
    realm: {
      name: 'Ancestral Hills', icon: '🌿', description: 'The burial hills of a clan that ruled before the sects, where the ancestors do not stay quietly in their graves.',
      guardian: { name: 'The Restless Ancestor', icon: '👻', description: 'Nobody swept this grave for a thousand years, and its tenant has views on the matter.' },
    },
  },
  {
    id: 'dragonBoat', name: 'Dragon Boat Festival', han: '端', icon: '🐉', when: 'the fifth day of the fifth moon',
    description: 'For the poet who drowned himself in the Miluo River, and the fishermen who rowed out to save him. The boats race still.',
    before: 3, after: 3,
    rite: { kind: 'race', name: 'Row in the boat race', button: 'Take an oar', description: 'Four crews, one river, one drum. Pull in time with the drum and your boat flies.' },
    food: {
      itemId: 'fest_zongzi', name: 'Zongzi', icon: '🍙', description: 'Sticky rice and pork bound in bamboo leaves, first thrown to the river so the fish would leave the poet be.',
      buff: { name: 'Bound in Bamboo', modifiers: [{ key: 'attackPct', value: 10 }], durationSec: HOUR },
    },
    keepsake: { kind: 'dragonBoat', itemId: 'furn_dragonBoat', name: 'Model dragon boat', icon: '🛶', bonus: [{ key: 'attackPct', value: 2 }], description: 'A racing boat a pace long, carved down to the last oar and the drummer at the bow.' },
    realm: {
      name: 'Miluo Deeps', icon: '🌊', description: 'The river bed under the race, where the zongzi thrown for the poet have been piling up for two thousand years.',
      guardian: { name: 'The River Jiao', icon: '🐉', description: 'A flood dragon that has eaten very well every fifth moon for two thousand years.' },
    },
  },
  {
    id: 'qixi', name: 'Qixi', han: '鹊', icon: '🌌', when: 'the seventh day of the seventh moon',
    description: 'The one night a year the Weaver Girl and the Cowherd may meet, on a bridge of magpies thrown across the Silver River.',
    before: 3, after: 3,
    rite: { kind: 'bridge', name: 'Cross the magpie bridge', button: 'Cross it', description: 'Walk the bridge with your Dao companion and the bond between you deepens. Alone, you make a wish on the Weaver Girl’s star.' },
    food: {
      itemId: 'fest_qiaoguo', name: 'Qiaoguo', icon: '🥨', description: 'Twisted fried pastries, eaten by those who would like the Weaver Girl’s clever hands.',
      buff: { name: 'The Weaver’s Hands', modifiers: [{ key: 'skillSpeedPct', value: 10 }], durationSec: HOUR },
    },
    keepsake: { kind: 'magpieBridge', itemId: 'furn_magpieBridge', name: 'Magpie bridge', icon: '🐦', bonus: [{ key: 'skillXpPct', value: 3 }], description: 'A little arched bridge of carved magpies, wing over wing, on a stand of blue jade.' },
    realm: {
      name: 'Silver River', icon: '🌌', description: 'The river of stars between the two lovers, waded on foot. The magpies are elsewhere; the current is not.',
      guardian: { name: 'Loom Spirit of the Silver River', icon: '🧵', description: 'The Weaver Girl’s loom, left alone too long, which has started weaving on its own.' },
    },
  },
  {
    id: 'ghost', name: 'Ghost Festival', han: '鬼', icon: '👻', when: 'the fifteenth day of the seventh moon',
    description: 'The gates of the underworld stand open and the hungry dead walk. Food is set out for them, and lanterns floated to guide them home.',
    before: 3, after: 3,
    rite: { kind: 'lanterns', name: 'Float river lanterns', button: 'Float them', description: 'Lotus lanterns on the water lead the wandering dead back to the gate. It is good for the soul, and for your karma.' },
    food: {
      itemId: 'fest_offeringBuns', name: 'Offering Buns', icon: '🥟', description: 'Steamed buns set out for the dead. The dead have finished with them, so they are yours.',
      buff: { name: 'Fed by the Dead', modifiers: [{ key: 'soulDefensePct', value: 15 }], durationSec: HOUR },
    },
    keepsake: { kind: 'lotusLantern', itemId: 'furn_lotusLantern', name: 'Lotus lantern', icon: '🪷', bonus: [{ key: 'soulDefensePct', value: 3 }], description: 'A paper lotus with a candle in its heart, one that found its way back out of the underworld.' },
    realm: {
      name: 'Land Beyond the Ghost Gate', icon: '👻', description: 'The gate is open for the month. Going in is easy; it is coming out with something that takes doing.',
      guardian: { name: 'The Ghost King of the Open Gate', icon: '👹', description: 'Keeper of the gate, whose one month a year of work is making sure everyone goes back in.' },
    },
  },
  {
    id: 'midAutumn', name: 'Mid-Autumn Festival', han: '月', icon: '🌕', when: 'the fifteenth day of the eighth moon',
    description: 'The brightest moon of the year. Families gather under it with mooncakes, and Chang’e looks down from her palace with her jade rabbit.',
    before: 3, after: 3,
    rite: { kind: 'moon', name: 'Watch the moon', button: 'Sit under it', description: 'The full moon pours its yin qi down on anyone sitting still. Cultivate under it for a while.' },
    food: {
      itemId: 'fest_mooncake', name: 'Mooncake', icon: '🥮', description: 'Lotus paste and a salted egg yolk, the yolk standing for the moon itself.',
      buff: { name: 'Moon in the Belly', modifiers: [{ key: 'cultivationPct', value: 10 }], durationSec: HOUR },
    },
    keepsake: { kind: 'jadeRabbit', itemId: 'furn_jadeRabbit', name: 'Jade rabbit', icon: '🐇', bonus: [{ key: 'cultivationPct', value: 2 }], description: 'The moon rabbit with its pestle, carved from one piece of jade. It is still pounding.' },
    realm: {
      name: 'Moon Palace’s Shadow', icon: '🌕', description: 'The Moon Palace casts its shadow on the earth one night a year, and the shadow has rooms.',
      guardian: { name: 'The Moon Toad', icon: '🐸', description: 'Three-legged and wealthy beyond counting, it guards Chang’e’s back door and takes a coin from everyone who uses it.' },
    },
  },
  {
    id: 'doubleNinth', name: 'Double Ninth', han: '九', icon: '⛰️', when: 'the ninth day of the ninth moon',
    description: 'Twice nine, the most yang of days. People climb a height with a sprig of dogwood and drink chrysanthemum wine for a long life.',
    before: 3, after: 3,
    rite: { kind: 'heights', name: 'Climb the heights', button: 'Climb', description: 'Climb a peak with dogwood in your hair, as Huan Jing’s pupil did to escape the plague. It keeps you hale.' },
    food: {
      itemId: 'fest_chongyangCake', name: 'Double Ninth Cake', icon: '🍰', description: 'Nine layers of steamed cake, for climbing nine steps higher when you cannot climb a mountain.',
      buff: { name: 'Nine Steps Higher', modifiers: [{ key: 'maxHpPct', value: 10 }], durationSec: HOUR },
    },
    keepsake: { kind: 'chrysanthemum', itemId: 'furn_chrysanthemum', name: 'Chrysanthemums in a pot', icon: '🌼', bonus: [{ key: 'lifespanFlat', value: 3 }], description: 'Golden chrysanthemums that flower in the ninth moon, whatever the moon actually is.' },
    realm: {
      name: 'Dogwood Peak', icon: '⛰️', description: 'The peak Huan Jing sent his pupil up, still wreathed in the plague he escaped.',
      guardian: { name: 'Plague Demon of the Ru River', icon: '🌫️', description: 'Huan Jing’s pupil drove it off once. It has had a long time to think about that.' },
    },
  },
  {
    id: 'solstice', name: 'Winter Solstice', han: '冬', icon: '❄️', when: 'the Winter Solstice',
    description: 'The longest night, and from tomorrow the days grow again. A household eats dumplings together so nobody’s ears freeze off.',
    before: 3, after: 3,
    rite: { kind: 'dumplings', name: 'Share the solstice dumplings', button: 'Sit down to them', description: 'A bowl of dumplings with everyone under your roof. It mends the body and warms the qi.' },
    food: {
      itemId: 'fest_jiaozi', name: 'Solstice Dumplings', icon: '🥟', description: 'Dumplings folded in the shape of ears, by an old doctor’s prescription against frostbite.',
      buff: { name: 'Warm to the Ears', modifiers: [{ key: 'qiRegenPct', value: 15 }], durationSec: HOUR },
    },
    keepsake: { kind: 'plumChart', itemId: 'furn_plumChart', name: 'Nine Nines plum chart', icon: '🌸', bonus: [{ key: 'maxHpPct', value: 2 }], description: 'A plum branch of eighty-one petals, one coloured in each day from the solstice. When it is full, it is spring.' },
    realm: {
      name: 'Longest Night', icon: '🌑', description: 'Somewhere the night of the solstice does not end. Things live there that do not like the days growing longer.',
      guardian: { name: 'The Frost Hag', icon: '❄️', description: 'She would like the night to go on, and she would like your ears.' },
    },
  },
];

export const FESTIVAL_BY_ID = Object.fromEntries(FESTIVALS.map((f) => [f.id, f])) as Record<FestivalId, FestivalDef>;

/** Month and day of each festival, by year. Lunar ones from published calendars; see the note at the top. */
export const FESTIVAL_DATES: Record<number, Record<FestivalId, [number, number]>> = {
  2026: { spring: [2, 17], lantern: [3, 3], qingming: [4, 5], dragonBoat: [6, 19], qixi: [8, 19], ghost: [8, 27], midAutumn: [9, 25], doubleNinth: [10, 18], solstice: [12, 22] },
  2027: { spring: [2, 6], lantern: [2, 20], qingming: [4, 5], dragonBoat: [6, 9], qixi: [8, 8], ghost: [8, 16], midAutumn: [9, 15], doubleNinth: [10, 8], solstice: [12, 22] },
  2028: { spring: [1, 26], lantern: [2, 9], qingming: [4, 4], dragonBoat: [5, 28], qixi: [8, 26], ghost: [9, 3], midAutumn: [10, 3], doubleNinth: [10, 26], solstice: [12, 21] },
  2029: { spring: [2, 13], lantern: [2, 27], qingming: [4, 4], dragonBoat: [6, 16], qixi: [8, 16], ghost: [8, 24], midAutumn: [9, 22], doubleNinth: [10, 16], solstice: [12, 21] },
  2030: { spring: [2, 3], lantern: [2, 17], qingming: [4, 5], dragonBoat: [6, 5], qixi: [8, 5], ghost: [8, 13], midAutumn: [9, 12], doubleNinth: [10, 5], solstice: [12, 22] },
  2031: { spring: [1, 23], lantern: [2, 6], qingming: [4, 5], dragonBoat: [6, 24], qixi: [8, 24], ghost: [9, 1], midAutumn: [10, 1], doubleNinth: [10, 24], solstice: [12, 22] },
  2032: { spring: [2, 11], lantern: [2, 25], qingming: [4, 4], dragonBoat: [6, 12], qixi: [8, 12], ghost: [8, 20], midAutumn: [9, 19], doubleNinth: [10, 12], solstice: [12, 21] },
  2033: { spring: [1, 31], lantern: [2, 14], qingming: [4, 4], dragonBoat: [6, 1], qixi: [8, 1], ghost: [8, 9], midAutumn: [9, 8], doubleNinth: [10, 1], solstice: [12, 21] },
  2034: { spring: [2, 19], lantern: [3, 5], qingming: [4, 5], dragonBoat: [6, 20], qixi: [8, 20], ghost: [8, 28], midAutumn: [9, 27], doubleNinth: [10, 20], solstice: [12, 22] },
  2035: { spring: [2, 8], lantern: [2, 22], qingming: [4, 5], dragonBoat: [6, 10], qixi: [8, 10], ghost: [8, 18], midAutumn: [9, 16], doubleNinth: [10, 9], solstice: [12, 22] },
};

/** The festival foods, as items: served at every restaurant while their festival lasts, and found in its realm. */
export function festivalItems(): ItemDef[] {
  return FESTIVALS.map((f) => ({
    id: f.food.itemId, name: f.food.name, category: 'food' as const, icon: f.food.icon, sellPrice: 30, description: f.food.description,
    food: { heal: 2000, buff: f.food.buff },
  }));
}

export const FESTIVAL_FOOD_IDS = new Set(FESTIVALS.map((f) => f.food.itemId));

// ── The rites' numbers ───────────────────────────────────

/** Red envelope from your elders, in stone wagers of your realm. */
export const ENVELOPE_WAGERS = 0.5;
/** Riddles a day, and what each right answer pays in stone wagers. */
export const RIDDLES_PER_DAY = 3;
export const RIDDLE_WAGERS = 0.2;
/** The boat race: strokes of the drum, and the purse by place in stone wagers. */
export const RACE_STROKES = 10;
export const RACE_PURSE = [1, 0.5, 0.25, 0.1];
/** Qixi: bond with your companion, or the wish made alone. */
export const BRIDGE_BOND = 40;
/** Ghost Festival: karma for the lanterns. */
export const LANTERN_KARMA = 3;
/** Qingming: Dao heart steadied. */
export const GRAVES_DAO_HEART = 3;

/** The buffs the rites leave, where they leave one. */
export const RITE_BUFF: Partial<Record<RiteKind, { name: string; modifiers: Modifier[]; durationSec: number }>> = {
  firecrackers: { name: 'Red Against the Nian', modifiers: [{ key: 'luckFlat', value: 5 }], durationSec: 4 * HOUR },
  bridge: { name: 'A Wish on the Weaver’s Star', modifiers: [{ key: 'luckFlat', value: 3 }, { key: 'skillXpPct', value: 10 }], durationSec: 4 * HOUR },
  lanterns: { name: 'Lanterns on the Water', modifiers: [{ key: 'soulDefensePct', value: 10 }, { key: 'heartDemonResist', value: 5 }], durationSec: 4 * HOUR },
  moon: { name: 'Under the Full Moon', modifiers: [{ key: 'cultivationPct', value: 15 }], durationSec: 2 * HOUR },
  heights: { name: 'Dogwood in Your Hair', modifiers: [{ key: 'maxHpPct', value: 10 }, { key: 'luckFlat', value: 3 }], durationSec: 4 * HOUR },
  dumplings: { name: 'Warm Through', modifiers: [{ key: 'hpRegenPct', value: 25 }, { key: 'qiRegenPct', value: 15 }], durationSec: 4 * HOUR },
};

// ── Lantern riddles ──────────────────────────────────────

export interface RiddleDef {
  id: string;
  text: string;
  /** The answer first; the page shuffles them. */
  answers: [string, string, string];
}

export const RIDDLES: RiddleDef[] = [
  { id: 'shadow', text: 'It follows you in the sun and leaves you in the dark. It cannot be cut by any sword.', answers: ['Your shadow', 'A rival', 'Your qi'] },
  { id: 'echo', text: 'I answer every cultivator in the valley, and never say anything of my own.', answers: ['An echo', 'A sect elder', 'A spirit beast'] },
  { id: 'candle', text: 'The longer I stand, the shorter I grow. I weep while I work.', answers: ['A candle', 'An old master', 'A waterfall'] },
  { id: 'river', text: 'I have a bed but never sleep, a mouth but never eat, and I run without legs.', answers: ['A river', 'A rumour', 'A puppet'] },
  { id: 'footsteps', text: 'The more of me you take, the more of me you leave behind.', answers: ['Footsteps', 'Pills', 'Spirit stones'] },
  { id: 'seed', text: 'Buried, I do not die. Given water and patience, I climb toward heaven.', answers: ['A seed', 'A disciple', 'A heart demon'] },
  { id: 'needle', text: 'One eye and no sight, I lead a thread through cloth all day.', answers: ['A needle', 'A blind swordsman', 'A loom'] },
  { id: 'moon', text: 'Round on the fifteenth, gone by the first, and never once does it shine by its own light.', answers: ['The moon', 'A mooncake', 'A mirror'] },
  { id: 'mirror', text: 'I show you your face but have none. Turn me round and I show nothing.', answers: ['A mirror', 'A mask', 'A painting'] },
  { id: 'silence', text: 'Say my name and I am gone.', answers: ['Silence', 'A shadow', 'A ghost'] },
  { id: 'breath', text: 'Every cultivator begins with me, and nobody can hold me for long.', answers: ['A breath', 'A sword', 'A spirit stone'] },
  { id: 'cauldron', text: 'Fire below me, herbs within me, a fortune or a ruin in my belly by morning.', answers: ['A pill cauldron', 'A forge', 'A tribulation'] },
  { id: 'ink', text: 'Black as night, I make the talisman, the letter and the scripture, and I am ground on a stone.', answers: ['Ink', 'Coal', 'A shadow'] },
  { id: 'abacus', text: 'Beads in rows that never become a necklace; a merchant’s fingers make them sing.', answers: ['An abacus', 'A prayer string', 'A guqin'] },
  { id: 'fan', text: 'I make a wind with no qi at all, and in summer I am everybody’s friend.', answers: ['A fan', 'A wind talisman', 'A bird'] },
  { id: 'time', text: 'Mortals beg me for more of me; immortals hardly notice me pass.', answers: ['Time', 'Wealth', 'Lifespan pills'] },
  { id: 'egg', text: 'A house with no doors and no windows, and something alive inside that must break out.', answers: ['An egg', 'A sealed tomb', 'A treasure chest'] },
  { id: 'bell', text: 'Struck, I do not cry out in pain but call the monks to prayer.', answers: ['A bell', 'An anvil', 'A gong-bearer'] },
  { id: 'snow', text: 'I fall without being pushed, and every one of me is different, and none of me lasts the spring.', answers: ['Snow', 'Arrows', 'Rain'] },
  { id: 'door', text: 'Everyone passes through me, I never go anywhere, and I am closed to rivals.', answers: ['A door', 'A mountain', 'A secret realm'] },
  { id: 'name', text: 'It is yours, yet others use it far more than you do.', answers: ['Your name', 'Your sword', 'Your cave'] },
  { id: 'tea', text: 'Leaves in hot water; elders sip me slowly and pretend I am wisdom.', answers: ['Tea', 'Soup', 'A pill'] },
  { id: 'kite', text: 'I fly on a string without wings, and fall if the string is cut.', answers: ['A kite', 'A puppet', 'A lantern'] },
  { id: 'stairs', text: 'I go up and down a mountain sect all day without moving a step.', answers: ['Stairs', 'A messenger', 'A cloud'] },
  { id: 'chopsticks', text: 'Two brothers of one height: they eat every meal and never get fat.', answers: ['Chopsticks', 'Twin disciples', 'Temple guardians'] },
  { id: 'well', text: 'Dig me and I get deeper; draw from me and I fill again.', answers: ['A well', 'A cave', 'A grave'] },
  { id: 'clouds', text: 'I walk across the sky without feet, and weep when I grow too heavy.', answers: ['A cloud', 'An immortal', 'A crane'] },
  { id: 'tomorrow', text: 'Always coming, never here.', answers: ['Tomorrow', 'The tribulation', 'Your master'] },
  { id: 'lantern', text: 'Paper skin, a heart of fire, and on this night a riddle on my face.', answers: ['A lantern', 'A talisman', 'A fox spirit'] },
  { id: 'debt', text: 'The more of me there is, the less you have.', answers: ['Debt', 'Wealth', 'Qi'] },
];
