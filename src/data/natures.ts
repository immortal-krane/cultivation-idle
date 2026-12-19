import type { Modifier } from './types';

// People with a nature (roadmap stage 60, Release 1; docs/STAGE-60-PEOPLE-PLAN.md).
//
// Everyone you know has two traits: the companions and rivals of data/companions.ts, your own sect's
// disciples (data/sectLife.ts, TRAITS, whose ids are on this list too) and you. A trait names the deeds
// it is glad of and the ones it minds. A deed is something you did that people can hear of, and the
// game says which it is where it happens (systems/natures.ts, witness).

/** What people hear you did. */
export type Deed = 'kind' | 'cruel' | 'spare' | 'ruthless' | 'yield' | 'stand' | 'ambition' | 'trade' | 'wander' | 'withdraw' | 'craft' | 'betray';

/** Each deed in a few words, as the person's card and the Chronicle say it ("Mo Qingyu minds a kindness"). */
export const DEED_WORDS: Record<Deed, string> = {
  kind: 'a kindness',
  cruel: 'a cruel deed',
  spare: 'a foe spared',
  ruthless: 'a foe broken',
  yield: 'a challenge let stand',
  stand: 'a challenge answered',
  ambition: 'a breakthrough',
  trade: 'a good trade',
  wander: 'a new land walked',
  withdraw: 'a seclusion sealed',
  craft: 'fine work made',
  betray: 'a bond broken',
};

export interface NatureDef {
  id: string;
  name: string;
  /** One line on what it is, in the second person where it is yours. */
  text: string;
  likes: Deed[];
  dislikes: Deed[];
  /** Whether you may take it as your own (a few are a disciple's or a stranger's habits, not a heart). */
  yours: boolean;
  /** What someone of this nature gives once you have won their heart wholly: lasting while they are known to you. */
  wholly: { text: string; modifiers: Modifier[] };
}

export const NATURES: NatureDef[] = [
  { id: 'just', name: 'Just', text: 'Holds that a wrong is a wrong, whoever does it.', likes: ['kind'], dislikes: ['cruel', 'betray'], yours: true, wholly: { text: 'stands with you before your heart demons', modifiers: [{ key: 'heartDemonResist', value: 5 }] } },
  { id: 'merciful', name: 'Merciful', text: 'Would rather spare a foe than break one.', likes: ['spare', 'kind'], dislikes: ['ruthless', 'cruel'], yours: true, wholly: { text: 'tends your wounds', modifiers: [{ key: 'hpRegenPct', value: 5 }] } },
  { id: 'ruthless', name: 'Ruthless', text: 'Finishes what is started, and expects the same.', likes: ['ruthless'], dislikes: ['spare', 'yield'], yours: true, wholly: { text: 'shows you where to cut', modifiers: [{ key: 'critChancePct', value: 2 }] } },
  { id: 'proud', name: 'Proud', text: 'Measures everyone by how they stand up to a challenge.', likes: ['stand', 'ambition'], dislikes: ['yield'], yours: true, wholly: { text: 'drills you as hard as they drill themselves', modifiers: [{ key: 'attackPct', value: 3 }] } },
  { id: 'ambitious', name: 'Ambitious', text: 'Has eyes only for the next realm.', likes: ['ambition'], dislikes: ['yield'], yours: true, wholly: { text: 'shares what they learned at their own thresholds', modifiers: [{ key: 'breakthroughChance', value: 2 }] } },
  { id: 'loyal', name: 'Loyal', text: 'Keeps a bond for life, and minds anyone who does not.', likes: ['stand'], dislikes: ['betray'], yours: true, wholly: { text: 'is at your back in every fight', modifiers: [{ key: 'maxHpPct', value: 3 }] } },
  { id: 'mercenary', name: 'Mercenary', text: 'Everything has a price, a kindness included.', likes: ['trade', 'ambition'], dislikes: ['kind'], yours: true, wholly: { text: 'keeps a ledger of where good things are found', modifiers: [{ key: 'lootChancePct', value: 5 }] } },
  { id: 'curious', name: 'Curious', text: 'Wants to see the next land and the next recipe.', likes: ['wander', 'craft'], dislikes: ['withdraw'], yours: true, wholly: { text: 'tells you everything they have found out', modifiers: [{ key: 'insightPct', value: 5 }] } },
  { id: 'quiet', name: 'Quiet', text: 'Keeps to themselves, and likes others who can.', likes: ['withdraw', 'craft'], dislikes: ['stand'], yours: true, wholly: { text: 'sits with you while you cultivate', modifiers: [{ key: 'stabilityPct', value: 5 }] } },
  { id: 'cheerful', name: 'Cheerful', text: 'Glad of a good turn, and sorry to see a cruel one.', likes: ['kind', 'spare'], dislikes: ['cruel'], yours: true, wholly: { text: 'brings luck wherever you go together', modifiers: [{ key: 'opportunityChancePct', value: 5 }] } },
  { id: 'diligent', name: 'Diligent', text: 'Believes in the work, every day of it.', likes: ['craft', 'withdraw'], dislikes: ['yield'], yours: true, wholly: { text: 'works beside you at your crafts', modifiers: [{ key: 'skillXpPct', value: 3 }] } },
  { id: 'brave', name: 'Brave', text: 'Would rather lose a fight than walk away from one.', likes: ['stand'], dislikes: ['yield'], yours: true, wholly: { text: 'stands under the storm with you', modifiers: [{ key: 'tribulationResistPct', value: 3 }] } },
  { id: 'steady', name: 'Steady-handed', text: 'Patient at the furnace and the anvil.', likes: ['craft'], dislikes: ['betray'], yours: false, wholly: { text: 'shows you a steadier hand at the bench', modifiers: [{ key: 'skillSpeedPct', value: 3 }] } },
  { id: 'sharpEyed', name: 'Sharp-eyed', text: 'Sees the good herb everyone else walks past.', likes: ['wander'], dislikes: ['withdraw'], yours: false, wholly: { text: 'points out what you would have walked past', modifiers: [{ key: 'gatherYieldPct', value: 3 }] } },
  { id: 'shrewd', name: 'Shrewd', text: 'Reads every deal and every duel before it starts.', likes: ['trade'], dislikes: ['yield'], yours: false, wholly: { text: 'tells you what a find is worth before you take it', modifiers: [{ key: 'lootChancePct', value: 3 }] } },
  { id: 'wicked', name: 'Wicked', text: 'Delights in what others call cruelty.', likes: ['cruel', 'ruthless'], dislikes: ['kind', 'spare'], yours: true, wholly: { text: 'teaches you an ugly trick or two', modifiers: [{ key: 'attackPct', value: 2 }, { key: 'lifestealPct', value: 1 }] } },
  { id: 'restless', name: 'Restless', text: 'Cannot sit still, and wants company on the road.', likes: ['wander', 'stand'], dislikes: ['withdraw'], yours: true, wholly: { text: 'keeps your blade moving', modifiers: [{ key: 'attackSpeedPct', value: 2 }] } },
  { id: 'patient', name: 'Patient', text: 'Waits for the right moment, however long it takes.', likes: ['withdraw'], dislikes: ['betray'], yours: true, wholly: { text: 'teaches you to let turbulence settle', modifiers: [{ key: 'turbulenceDecayPct', value: 5 }] } },
];

export const NATURE_BY_ID: Record<string, NatureDef> = Object.fromEntries(NATURES.map((n) => [n.id, n]));

/** The natures you may take as your own. */
export const YOUR_NATURES = NATURES.filter((n) => n.yours);

/** How many traits a nature has. */
export const TRAITS_EACH = 2;

/** Two traits that cannot share a heart: one is glad of what the other minds. */
export function naturesClash(a: string, b: string): boolean {
  const x = NATURE_BY_ID[a];
  const y = NATURE_BY_ID[b];
  if (!x || !y) return false;
  return x.likes.some((d) => y.dislikes.includes(d)) || y.likes.some((d) => x.dislikes.includes(d));
}

/**
 * The cast's natures, read from their personality lines (data/companions.ts, data/rivals.ts). The
 * first trait is the one whose gift they give when their heart is won wholly.
 */
export const CAST_NATURES: Record<string, [string, string]> = {
  // Rivals.
  linTian: ['proud', 'ambitious'],
  suMeiyue: ['just', 'brave'],
  moQingyu: ['mercenary', 'curious'],
  xueWuhen: ['ruthless', 'wicked'],
  guYan: ['diligent', 'loyal'],
  baiShou: ['patient', 'ruthless'],
  jiangWanyin: ['brave', 'just'],
  tangShuang: ['diligent', 'proud'],
  chengYuanzhi: ['shrewd', 'patient'],
  guWenshu: ['just', 'diligent'],
  xueMochi: ['proud', 'wicked'],
  meiQingshan: ['merciful', 'curious'],
  baiYunxiu: ['proud', 'steady'],
  luoJiyuan: ['diligent', 'quiet'],
  qinMuyao: ['wicked', 'quiet'],
  yeLingxi: ['proud', 'just'],
  lanFeiyu: ['patient', 'quiet'],
  xiaoLinglong: ['mercenary', 'shrewd'],
  yanHongluan: ['wicked', 'restless'],
  shiTiezhu: ['patient', 'steady'],
  // Wanderers.
  yunQingxuan: ['merciful', 'patient'],
  huaLian: ['cheerful', 'curious'],
  fengXiao: ['cheerful', 'brave'],
  shenYue: ['quiet', 'shrewd'],
  lanRuoxi: ['loyal', 'brave'],
  heiYao: ['loyal', 'ruthless'],
  muChengfeng: ['patient', 'shrewd'],
  anQiyue: ['steady', 'quiet'],
  weiZhaoyan: ['loyal', 'patient'],
  luoQingtian: ['restless', 'cheerful'],
  shangYinniang: ['mercenary', 'shrewd'],
  gengWuyou: ['diligent', 'patient'],
  baiLuoxue: ['quiet', 'just'],
  tuobaYe: ['curious', 'steady'],
  qiaoWanqing: ['curious', 'merciful'],
  duZhanhun: ['just', 'ruthless'],
};

/**
 * A person reacts to one kind of deed at most once in this many in-game days (DAY_REAL_SEC each):
 * a sect mission or a sect war fight comes round often, and a heart is not moved by routine.
 */
export const REACT_EVERY_DAYS = 10;
/** Warmth a pleasing deed brings, and what a deed they mind costs. */
export const PLEASED_AFFINITY = 2;
export const OFFENDED_AFFINITY = 3;
/**
 * A deed done to someone else warms a friend only so far: up to here, one short of Devoted (80,
 * data/companionAsks.ts). Devotion is won by what you do with and for them (JOLicorice, 2026-12-03).
 */
export const GLAD_CEILING = 79;
/** The same for someone you keep your distance from: they warm no further than Close (below Kindred Spirit, 60). */
export const DISTANT_CEILING = 59;
/** After a Jealous Heart is settled it does not come again for this many in-game days. */
export const JEALOUS_COOLDOWN_DAYS = 7;
/** The same for a rival's relation to you and a disciple's loyalty. */
export const PLEASED_RELATION = 2;
export const OFFENDED_RELATION = 3;
/** Pleasing deeds at full affinity that win a heart wholly. */
export const HEART_WHOLE = 10;
/** What each person's card keeps of what moved them. */
export const NOTE_KEEP = 5;

/** Your own nature: a deed true to it steadies your Dao Heart, one against it shakes it. */
export const OWN_WITH_HEART = 2;
export const OWN_AGAINST_HEART = 3;
/** Deeds against one of your traits before it gives way to the nature your deeds show. */
export const DRIFT_AT = 10;

/** Gifts or time together at full affinity that bank one favour, and how many may be owed at once. */
export const FAVOUR_EVERY = 3;
export const FAVOURS_MAX = 3;
/** What calling in a favour of help adds to your next breakthrough. */
export const FAVOUR_HELP_CHANCE = 0.03;
/** Spirit stones a favour of a gift brings, before the realm's scale: a good encounter's haul (systems/opportunities.ts, STONE_SCALE). */
export const FAVOUR_STONES = 100;
/** Insight a favour of insight brings, before the realm's scale (data/opportunities.ts, INSIGHT_SCALE). */
export const FAVOUR_INSIGHT = 150;

/** What your own sect's library asks of its own disciples, as a share of its price. */
export const SECT_TEACHING_PRICE = 0.7;
/** Ranks a sect's breakthrough pill is brought down by while it is the one your next breakthrough takes. */
export const SECT_PILL_RANKS = 2;
