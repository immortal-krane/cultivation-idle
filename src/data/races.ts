import type { Modifier } from './types';

// The races a cultivator can be born as (roadmap stage 12; Lady_Nix asked for more than one).
// Chosen when a life begins, at creation or rebirth; a cultivator already walking the path stays
// human until the next life. Each has a strength and a cost, so none is simply the best.
//
// The human is the game as it was: every number was tuned for one, and every save before races is
// one. So the human's edge is the others' cost rather than a bonus of its own: they learn the
// professions and the Dao more slowly (OTHERS_LEARN_SLOWER), and the human stays the fastest
// learner without the whole game getting faster.

export type RaceId = 'human' | 'demon' | 'divine' | 'fox' | 'ghost' | 'phoenix' | 'hare' | 'beastkin' | 'verdant' | 'stoneborn' | 'jiaoren' | 'guspirit' | 'dragonkin' | 'dreamborn' | 'paper' | 'artifact';

/**
 * How a race beyond the first four is found (roadmap stage 63, docs/RACES-PLAN.md): a deed done in
 * any life, kept for every life after and chosen at the next rebirth. Judged in systems/races.ts.
 */
export interface RaceFind {
  hint: string;
}

export interface RaceDef {
  id: RaceId;
  name: string;
  icon: string;
  /** Its character, for the creation card. */
  han: string;
  description: string;
  /** What it is good at and what it pays, in a line each, for the card. */
  strength: string;
  cost: string;
  /**
   * What a new player notices in the first hours, in plain words with the real numbers, so the
   * choice is between things felt and not only between percentages.
   */
  firstHours: string;
  modifiers: Modifier[];
  /** Karma a life of this race starts with. */
  karma: number;
  /** Extra cultivation speed at night, in percent (systems/time.ts, dayNightCultivation). */
  nightCultivationPct: number;
  /** Affinity gained with companions, times this (systems/companions.ts). */
  charm: number;
  /** A race found in the world rather than open at creation (systems/races.ts, raceFound). */
  find?: RaceFind;
}

/** What every race but the human pays: professions and the Dao come slower. */
const OTHERS_LEARN_SLOWER: Modifier[] = [{ key: 'skillXpPct', value: -10 }, { key: 'insightPct', value: -8 }];

export const RACES: RaceDef[] = [
  {
    id: 'human', name: 'Human', icon: '🧑', han: '人',
    description: 'The most numerous and the most stubborn. Nothing comes easily to a human, and so they learn to do everything.',
    strength: 'Learns professions and the Dao faster than any other.',
    cost: 'No edge in a fight but what you earn.',
    firstHours: 'Crafts level and Dao insight gathers at full pace: every other race earns 10% less profession experience and 8% less insight, so a human reaches each new recipe first.',
    modifiers: [],
    karma: 0, nightCultivationPct: 0, charm: 1,
  },
  {
    id: 'demon', name: 'Demon', icon: '😈', han: '魔',
    description: 'Born in the world below with blood that runs hot and a body that mends by morning. The righteous sects watch you from the door.',
    strength: 'A stronger body and blood, and the dark feeds your cultivation.',
    cost: 'Heaven hates you a little: harder tribulations, karma that starts low, and a slower hand at the professions and the Dao.',
    firstHours: 'Meditating at night is 15% faster, and the early hunts hit softer on a body with 15% more defence and 10% more vitality. On the Fist path Blood Qi fills 25% faster; on any other path that part does nothing.',
    modifiers: [{ key: 'physiquePct', value: 15 }, { key: 'maxHpPct', value: 10 }, { key: 'bloodQiGainPct', value: 25 }, { key: 'tribulationResistPct', value: -10 }, ...OTHERS_LEARN_SLOWER],
    karma: -30, nightCultivationPct: 15, charm: 1,
  },
  {
    id: 'divine', name: 'Divine', icon: '😇', han: '神',
    description: 'A trace of an old god in the blood: the lightning knows your name and the soul is hard to touch. The demonic sects will not have you.',
    strength: 'Tribulations and blows to the soul fall softer.',
    cost: 'A fragile body, and a slower hand at the professions and the Dao. Karma starts high, and falls like anyone’s.',
    firstHours: 'The breakthrough storms and heart demons that end early lives are gentler: +20% tribulation resistance and +10 heart demon resistance. The early hunts hurt more, with 15% less physical defence.',
    modifiers: [{ key: 'tribulationResistPct', value: 20 }, { key: 'soulDefensePct', value: 20 }, { key: 'heartDemonResist', value: 10 }, { key: 'physiquePct', value: -15 }, ...OTHERS_LEARN_SLOWER],
    karma: 30, nightCultivationPct: 0, charm: 1,
  },
  {
    id: 'fox', name: 'Fox Spirit', icon: '🦊', han: '狐',
    description: 'A fox who cultivated a human shape and kept the tails. Fortune follows you, and so do people.',
    strength: 'Luck, a step nobody can catch, and a charm companions find hard to resist.',
    cost: 'A slighter body, with less vitality, and a slower hand at the professions and the Dao.',
    firstHours: 'Blows miss you more often (+15% evasion) and +5 luck shows in drops and fortune from the first day, but you start with 10% less vitality. Companions warm to you half again as fast.',
    modifiers: [{ key: 'luckFlat', value: 5 }, { key: 'evasionPct', value: 15 }, { key: 'maxHpPct', value: -10 }, ...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1.5,
  },
  // ── Found in the world (roadmap stage 63, batch 1). Each changes how one system is played; the
  // numbers are in RACE_NUMBERS below, and the systems that read them are named there.
  {
    id: 'ghost', name: 'Ghost Cultivator', icon: '👻', han: '鬼',
    description: 'A soul that crossed the Yellow Springs and came back in human shape. The living feel a draught when you pass.',
    strength: 'Soul arts landed in a fight build Spiritual Sense.',
    cost: 'Healing pills mend a spirit body 15% less, and a slower hand at the professions and the Dao.',
    firstHours: 'Every soul-damage art that lands adds a quarter point of Spiritual Sense, up to 3 a day and 10 for each realm you have reached. A Minor Healing Pill mends 51 vitality, not 60.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who crosses the Yellow Springs, in the World Below, to the Naihe Bridge.' },
  },
  {
    id: 'phoenix', name: 'Phoenixkin', icon: '🪶', han: '凰',
    description: 'An ember-feathered people whose ancestral flame outlives the body that carries it.',
    strength: 'Once an outing, a blow that would end you burns your ember feathers instead.',
    cost: 'The feathers take a day to grow back, or spirit stones to hurry them; never in a storm, a duel or on the Martial Stage. A slower hand at the professions and the Dao.',
    firstHours: 'The first hunt that should kill you leaves you on 30% vitality instead, once, and then the feathers regrow over a day of play.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who hatches a Vermilion Phoenix Chick.' },
  },
  {
    id: 'hare', name: 'Moon Hare Spirit', icon: '🐇', han: '兔',
    description: 'Of the lunar hare clans, who tend medicine gardens and pound pills in jade mortars.',
    strength: 'Splits a healing pill into three doses, each 40% as strong.',
    cost: 'Each dose builds resistance like a whole pill and carries half its toxicity, and a slower hand at the professions and the Dao.',
    firstHours: 'One Minor Healing Pill becomes three that mend 24 each: small top-ups in a long hunt, at the price of more toxicity and resistance than the whole pill.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who brings the Jade Rabbit home from the Mid-Autumn Festival, or reaches Alchemy 60.' },
  },
  {
    id: 'beastkin', name: 'Spirit Beastkin', icon: '🐾', han: '獸',
    description: 'Descended from the awakened beasts of the Southern Wilds, with the ears, claws, antlers or markings to show it.',
    strength: 'One beast at your side becomes your packmate, and fights won together teach it a move made with you.',
    cost: 'One packmate at a time: another starts the bond again. A resentful beast will not bond. A slower hand at the professions and the Dao.',
    firstHours: 'A packmate at your side learns its move after 25 foes slain together, and it grows stronger at 100 and 300. A rabbit mends you, a tortoise shields you, a serpent freezes the foe.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who hatches ten beasts.' },
  },
  // ── Batch 2: races that join two systems.
  {
    id: 'verdant', name: 'Verdant Spirit', icon: '🌳', han: '木',
    description: 'An ancient willow, ginseng root or flowering tree that woke one spring and walked.',
    strength: 'Take root in one field while you cultivate at home: it grows at double pace beside you.',
    cost: 'Rooted, you are held to it: a hunt, a journey or a secret realm ends the session. A slower hand at the professions and the Dao.',
    firstHours: 'Root yourself in a field and meditate: that field grows twice as fast, and a crop grown wholly while you stayed rooted bears half again as much. Leave home and the session ends; the crop keeps what it grew.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one whose spirit tree in the Herb Garden grows into a Shade Tree.' },
  },
  {
    id: 'stoneborn', name: 'Stoneborn', icon: '🪨', han: '石',
    description: 'A mountain spirit of the Kunlun Highlands. As it tempers, veins of jade, iron or gold show through its skin.',
    strength: 'Hold ore in your body while you temper: the stage ends and it comes out as ingots, half again as many as the smith would draw.',
    cost: 'The ore is locked in you until the stage is done, so the body and the forge want the same ore. A slower hand at the professions and the Dao.',
    firstHours: 'Set up to 10 smelts of ore into your body at the Body Road. While it is held your tempering goes 10% faster, and when the stage ends you draw out the ingots.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who defeats the Broken Sword Patriarch in the Kunlun Highlands.' },
  },
  {
    id: 'jiaoren', name: 'Jiaoren Pearlfolk', icon: '🧜', han: '珠',
    description: 'A sea people of the Thousand Isles, whose tears harden into spirit pearls.',
    strength: 'A pearl woven into a ward raises a second ward, half as strong, when the first one fails.',
    cost: 'A pearl forms every 8 hours of play, at most 3 held, and the ward spends it. A slower hand at the professions and the Dao.',
    firstHours: 'When a shield talisman runs out in a fight, a pearl raises it again at half strength. In a tribulation, once the last warding talisman is spent, a pearl takes 20% from one more bolt, once a storm.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who defeats the Turtle Who Carries an Isle, lord of the Thousand Isles.' },
  },
  {
    id: 'guspirit', name: 'Gu Spirit', icon: '🐛', han: '蛊',
    description: 'A colony of spirit insects from the Myriad Venom Jungle that shares one mind and wears one human shape.',
    strength: 'Send part of your swarm out: to tend a Gu so it eats nothing of yours, to mark the foes of a hunting ground, or to fight beside you.',
    cost: 'Each share of the swarm away takes 10% of your maximum vitality. A slower hand at the professions and the Dao.',
    firstHours: 'Up to three shares. A tended Gu feeds itself. In the scouted hunting ground each foe starts its fight with 20% torn from its defence. A fighting swarm strikes beside you like a small beast.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who refines a Gu upward as far as it goes.' },
  },
  // ── Batch 3: races that change how a fight or a session is planned.
  {
    id: 'dragonkin', name: 'Dragonkin', icon: '🐉', han: '龍',
    description: 'Descended from the flood dragons of the Leviathan Coast, horned and scaled like a river at night.',
    strength: 'A share of the qi your arts spend gathers in a dragon pearl; when it is full, the next art strikes harder by what it held.',
    cost: 'While the pearl holds qi your maximum qi is lower by as much, and it is lost when the fight ends. A slower hand at the professions and the Dao.',
    firstHours: '15% of the qi your arts spend goes into the pearl, up to 20% of your maximum qi. Full, it makes your next attack art 50% stronger, or waits for a boss if you choose.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who slays the Abyssal Leviathan off the Leviathan Coast.' },
  },
  {
    id: 'dreamborn', name: 'Dreamborn', icon: '🦋', han: '夢',
    description: 'Formed in the dreams cultivators share in the Valley of Wailing Souls, and never quite woken from them.',
    strength: 'Rehearse one art on your belt through a seclusion: its first cast after you come out has a gift of its own.',
    cost: 'One rehearsal at a time, and taking that art off the belt loses it. A slower hand at the professions and the Dao.',
    firstHours: 'After a seclusion served to its end, the rehearsed art\'s first cast is sure: an attack art crits, a control art cannot be guarded against, a healing art heals double, a stance lasts twice as long.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who clears the Tomb of the Ghost King, beneath the Valley of Wailing Souls.' },
  },
  {
    id: 'paper', name: 'Paper Spirit', icon: '📜', han: '紙',
    description: 'A funerary effigy from the Ghost Gate Hollow that woke carrying a stranger\'s last wish.',
    strength: 'Inscribe a talisman onto your own body and choose what sets it off; it does not take a place on the belt.',
    cost: 'It burns away when it fires, and inscribing another spends a real talisman. A slower hand at the professions and the Dao.',
    firstHours: 'One inscription: a talisman you hold, set to fire below 35% vitality, as a boss stands before you, when a soul blow strikes, or (a warding talisman) at a storm\'s first bolt.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who walks the Ghost Gate Hollow, the road down to the World Below.' },
  },
  {
    id: 'artifact', name: 'Awakened Artifact', icon: '🔔', han: '器',
    description: 'A sword, a bell, a mirror or a cauldron that grew a soul over centuries and took a body to carry it.',
    strength: 'Choose your vessel once a life; reforging it at the forge grows its gift in five steps.',
    cost: 'The vessel fills one treasure slot for the whole life. A slower hand at the professions and the Dao.',
    firstHours: 'Sword: +3% crit and +2% attack a step. Bell: once a fight it breaks a foe\'s wind-up and stuns it. Mirror: turns 6% of each soul blow back a step. Cauldron: 15% a step that a pill comes out a grade finer.',
    modifiers: [...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1,
    find: { hint: 'Found by one who forges a masterpiece, or whose weapon earns a name past Nascent Soul.' },
  },
];

/**
 * The found races' numbers, in one place (roadmap stage 63). Read by systems/races.ts and the systems
 * it hooks: the soul arts (combat.ts), healing (inventory.ts, secretRealm.ts), the death check
 * (combat.ts) and the beasts at your side (combat.ts).
 */
export const RACE_NUMBERS = {
  /** Ghost: Spiritual Sense for each soul-damage art that lands, the most a day, and the most a realm reached. */
  ghostSensePerArt: 0.25,
  ghostSensePerDay: 3,
  ghostSensePerRealm: 10,
  /** Ghost: share of a healing pill's vitality a spirit body takes. */
  ghostPillHeal: 0.85,
  /** Phoenixkin: vitality the feathers leave you on, as a share of the most you have. */
  emberRevivePct: 30,
  /** Phoenixkin: world seconds for burnt feathers to grow back by themselves (a day of play). */
  emberRegrowSec: 86_400,
  /** Phoenixkin: spirit stones to hurry them, times 4 for each realm (a third of a Dao companion's vow). */
  emberStonesBase: 100,
  /** Moon Hare: doses a pill splits into, each one's strength, and each one's share of the whole pill's toxicity. */
  hareDoses: 3,
  hareDoseStrength: 0.4,
  hareDoseToxicity: 0.5,
  /** Beastkin: foes slain together for each step of the bond, how often the packmate's move comes, and how long its shield and bleed last. */
  packSteps: [25, 100, 300],
  packMoveSec: 10,
  packEffectSec: 6,
  /** Verdant: how much faster the rooted field grows while you cultivate at home, and the harvest of one grown wholly rooted. */
  rootGrowth: 2,
  rootWholeYield: 1.5,
  /** Stoneborn: smelts of ore the body holds at most, ingots out for each the smith would draw, and the tempering a held load quickens. */
  stoneLoads: 10,
  stoneYield: 1.5,
  stoneTemperPct: 10,
  /** Jiaoren: world seconds for a pearl to form, the most held, and a pearled ward's strength against the first. */
  pearlSec: 8 * 3600,
  pearlMax: 3,
  pearlWard: 0.5,
  /** Gu Spirit: shares of the swarm, maximum vitality each one away takes, the swarm's strike, and the scout's mark. */
  swarmShares: 3,
  swarmHpPct: 10,
  swarmPower: 0.1,
  scoutShredPct: 20,
  scoutShredSec: 10,
  /** Dragonkin: share of qi spent the pearl takes, the most it holds (of maximum qi), and the art it powers: 1 + this x its share. */
  dragonShare: 0.15,
  dragonCapPct: 20,
  dragonPower: 2.5,
  /** Dreamborn: a rehearsed heal or stance, times this. */
  dreamDouble: 2,
  /** Paper Spirit: the vitality below which a 'low' inscription fires. */
  paperLowPct: 35,
  /** Awakened Artifact: steps of reforging, and each step's gift. */
  vesselSteps: 5,
  swordCritPct: 3,
  swordAttackPct: 2,
  bellStunSec: 0.3,
  mirrorPct: 6,
  cauldronPct: 15,
} as const;

/** The parts of a race that are not modifiers, said with their numbers, for the card and the sheet. */
export function raceExtras(r: RaceDef): string[] {
  const out: string[] = [];
  if (r.karma) out.push(`Karma starts at ${r.karma > 0 ? '+' : ''}${r.karma} (a human starts at 0)`);
  if (r.nightCultivationPct) out.push(`+${r.nightCultivationPct}% cultivation at night`);
  if (r.charm !== 1) out.push(`Companions' affinity grows ×${r.charm}`);
  return out;
}

/** Whether an id names a race this version knows. Anything else reads as human (raceOf). */
export function isRaceId(id: unknown): id is RaceId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(RACE_BY_ID, id);
}

export const RACE_BY_ID = Object.fromEntries(RACES.map((r) => [r.id, r])) as Record<RaceId, RaceDef>;

/** A life's race, human for any save from before races. */
export function raceOf(state: { player: { race?: RaceId } }): RaceDef {
  const id = state.player.race;
  return isRaceId(id) ? RACE_BY_ID[id] : RACE_BY_ID.human;
}
