import type { Deed } from './natures';

// Your name in the world (roadmap stage 60, Release 3; docs/STAGE-60-PEOPLE-PLAN.md).
//
// Fame and infamy are earned by deeds, not by realm (realm is data/recognition.ts). Each land keeps its
// own, and word spreads slowly to the lands a road away. Both are an even trade (owner, 2026-12-02):
// fame opens doors and softens prices; infamy bars some doors and opens the Ghost Market and the black
// stalls wider. Neither does the climbing for you.

/** What each deed adds where you stand: to fame, or to infamy. Deeds not listed are nobody's business. */
export const DEED_RENOWN: Partial<Record<Deed, { fame?: number; infamy?: number }>> = {
  kind: { fame: 3 },
  spare: { fame: 3 },
  stand: { fame: 4 },
  ambition: { fame: 5 },
  craft: { fame: 2 },
  cruel: { infamy: 5 },
  ruthless: { infamy: 3 },
  betray: { infamy: 6 },
};

/** Fame and infamy run from 0 to this in each land. */
export const RENOWN_MAX = 100;
/** Each in-game day a land's neighbours move this share of the way toward half of what it holds. */
export const RENOWN_SPREAD = 0.1;
export const RENOWN_SPREAD_SHARE = 0.5;

/** The words for where you stand in a land, from this much up. */
export const FAME_TIERS = [
  { from: 30, word: 'Known', priceOff: 0.05 },
  { from: 60, word: 'Famed', priceOff: 0.1 },
] as const;
export const INFAMY_TIERS = [
  { from: 30, word: 'Feared', markup: 0.1 },
  { from: 60, word: 'Notorious', markup: 0.1 },
] as const;

/** Where you are Notorious (and more feared than famed), the teahouse and the restaurant will not serve you. */
export const BARRED_VENUES = ['teahouse', 'restaurant'] as const;
/** Where you are Notorious in the World Below, the Ghost Market sets out one lot more, this much cheaper. */
export const GHOST_INFAMY_OFF = 0.15;
/** A black stall, where you are Notorious in a town: lots a day, at this much over their worth. */
export const BLACK_LOTS = 3;
export const BLACK_MARKUP = 1.5;

/** A hero's request, where you are Famed: put down this many of a local beast. */
export const HERO_QTY = 15;
/** What a hero's request pays, in kills' worth of the land's own beasts each (systems/wilds.ts, landKillWorth), and the fame it brings. */
export const HERO_STONES_PER_KILL = 3;
export const HERO_FAME = 6;

// ── Rumours ───────────────────────────────────────────────────────

/** Chance each in-game day that a rival who holds a grudge spreads a rumour where your fame is. */
export const RUMOUR_CHANCE_PER_DAY = 0.04;
/** Fame a land must hold before a rumour is worth spreading there, and the most one takes. */
export const RUMOUR_AT = 15;
export const RUMOUR_TAKES = 15;
/** The deeds that answer a rumour: two of these, named in it. */
export const RUMOUR_ANSWERS: Deed[] = ['kind', 'spare', 'stand', 'ambition', 'craft'];

export const RUMOUR_LINES = [
  '{rival} is telling anyone in {region} who will listen that you bought your last breakthrough.',
  'In {region} they say, on {rival}\'s word, that you ran from a fight.',
  '{rival} has paid a storyteller in {region} to tell how you cheated a widow.',
];

// ── Nemeses ───────────────────────────────────────────────────────

/** Chance a cruel deed makes someone swear to surpass you, and a proud foe spared does. */
export const NEMESIS_CRUEL_CHANCE = 0.1;
export const NEMESIS_SPARE_PROUD_CHANCE = 0.5;
/**
 * Kin of the slain (roadmap stage 60): the first time you kill one of these, a person and not a beast,
 * 35% that a child, a sibling or a last disciple swears vengeance.
 */
export const NEMESIS_KIN_CHANCE = 0.35;
export const KIN_OF: Record<string, string> = {
  fallenGeneral: 'the Fallen Divine General',
  theLastAbbot: 'the Last Abbot',
  wardenOfTheShore: 'the Warden of the Shore',
  thePrefect: 'the Prefect',
  theUndefeated: 'the Undefeated',
  anImmortalKing: 'the Immortal King',
  theEmperorOfAHundredWorlds: 'the Emperor of a Hundred Worlds',
  theSpringMatron: 'the Spring Matron',
  theLanternWarden: 'the Lantern Warden',
  theBloodPoolSovereign: 'the Blood Pool Sovereign',
  vaultBoneAbbot: 'the Bone Abbot',
  tollKing: 'the Toll King',
  brokenSwordPatriarch: 'the Broken Sword Patriarch',
  sandQueen: 'the Sleeping Queen',
  lanternKeeper: 'the Lantern Keeper',
  stairGatekeeper: 'the Keeper of the Long Stair',
  terror_redDust: 'Red Ledger',
  terror_fallenBattlefield: 'the General Who Would Not Lie Down',
};
/** In-game days a nemesis trains before coming back, at least and at most. */
export const NEMESIS_AWAY_DAYS = [20, 40] as const;
/** How long a nemesis waits for you before striking on their own, in world seconds (as heaven's hunters do). */
export const NEMESIS_WAIT_SEC = 2 * 3600;
/** A nemesis comes back strong: against you as you are then, at this share of your strength. */
export const NEMESIS_MATCH = 0.95;
/** Losing wounds you, as heaven's hunters do, and nothing is taken (owner, 2026-12-02). */
export const NEMESIS_WOUND_PCT = -30;
export const NEMESIS_WOUND_SEC = 2 * 3600;
/** Beating one: fame where you stand. */
export const NEMESIS_FAME = 8;

export const NEMESIS_NAMES = ['Gao Ren', 'Lu Wan', 'Zhao Qiu', 'Fang Yi', 'Kong Shuang', 'Pei Jun', 'Ruan Xing', 'Tao Ling', 'Wen Zhe', 'Yao Bing'];

export const NEMESIS_WHY: Record<'cruel' | 'spare' | 'kin', string[]> = {
  kin: ['the child of {foe}, whom you cut down', 'sworn sibling to {foe}, whom you killed', 'the last disciple of {foe}, who buried what you left'],
  cruel: ['whose family you wronged', 'whose master you robbed', 'who watched what you did and will not forget it'],
  spare: ['the proud foe you spared, who cannot bear to owe you a life', 'who will not live as the one you let go'],
};

export const NEMESIS_HEARD = [
  '{name} was seen at a waterfall in {region}, training until the rocks split.',
  'Word comes that {name} has taken a master in {region}, and asks after you.',
  'They say {name} came out of a secret realm a stage higher, and said your name.',
];

// ── Masks ────────────────────────────────────────────────────────

/** The realm a mask may be worn from: Foundation Establishment. */
export const MASK_REALM = 2;
/** Chance each deed done in a mask is seen through. */
export const MASK_SEEN_CHANCE = 0.04;
/** What of a mask's infamy is laid at your door when it is seen through. */
export const MASK_EXPOSED_SHARE = 0.5;
/** The longest a mask's name may be. */
export const MASK_NAME_MAX = 24;
