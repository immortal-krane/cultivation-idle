import { rank } from './palette';
import type { Gender } from './pronouns';
import { RIVALS } from './rivals';
import type { Alignment } from './sects';
import type { BaseElement, ItemCategory, Modifier, PathId, RootGrade } from './types';

// Dao companions. See docs/SPEC.md ("Dao Companions").

export interface CompanionDef {
  id: string;
  name: string;
  title: string;
  icon: string;
  kind: 'rival' | 'wanderer';
  gender: Gender;
  talent: number;
  path: PathId;
  element: BaseElement | null;
  root: RootGrade;
  alignment: Alignment;
  personality: string;
  /** Specific items they treasure. */
  loves: string[];
  likes: ItemCategory[];
  dislikes: ItemCategory[];
  /** Wanderers: the scene in which you first meet them. */
  meetText?: string;
  /** Wanderers: where you might cross paths. */
  meetHint?: string;
}

type Tastes = Pick<CompanionDef, 'loves' | 'likes' | 'dislikes'>;

const RIVAL_TASTES: Record<string, Tastes> = {
  linTian: { loves: ['star_iron_sword', 'golden_essence_ore', 'starfall_iron'], likes: ['weapon'], dislikes: ['food'] },
  suMeiyue: { loves: ['snow_lotus', 'soul_calming_orchid', 'bodhi_leaf'], likes: ['herb'], dislikes: ['weapon'] },
  moQingyu: { loves: ['hundred_year_ginseng', 'dragon_blood_grass', 'purple_lingzhi'], likes: ['pill'], dislikes: ['ore'] },
  xueWuhen: { loves: ['blood_essence', 'soul_essence'], likes: ['material'], dislikes: ['food'] },
  guYan: { loves: ['jade_ginseng_soup', 'dragon_blood_feast', 'peach_banquet'], likes: ['food'], dislikes: ['treasure'] },
  baiShou: { loves: ['gu_venom', 'venom_essence_pill'], likes: ['egg'], dislikes: ['talisman'] },
  jiangWanyin: { loves: ['black_iron', 'thunder_crystal'], likes: ['weapon'], dislikes: ['talisman'] },
  tangShuang: { loves: ['frost_orchid', 'snow_lotus', 'starlight_dew_grass'], likes: ['herb'], dislikes: ['treasure'] },
  chengYuanzhi: { loves: ['jade_array_flag', 'cloud_paper', 'starsilver_array_flag'], likes: ['formation'], dislikes: ['food'] },
  xiaoLinglong: { loves: ['spirit_jade', 'ember_ginseng'], likes: ['treasure'], dislikes: ['ore'] },
  // The bow's two (roadmap stage 41): good wood and good feathers, and no patience for pills.
  guWenshu: { loves: ['spirit_ink', 'cloud_paper', 'ironwood'], likes: ['material'], dislikes: ['food'] },
  xueMochi: { loves: ['cinnabar_ink', 'cinnabar', 'thunder_crystal'], likes: ['ore'], dislikes: ['herb'] },
  meiQingshan: { loves: ['cinnabar_ink', 'cloud_paper', 'dew_lotus'], likes: ['herb'], dislikes: ['ore'] },
  baiYunxiu: { loves: ['parasol_paper', 'spirit_jade', 'phoenix_parasol'], likes: ['material'], dislikes: ['food'] },
  luoJiyuan: { loves: ['puppet_jade_core', 'spirit_thread', 'golden_silk_nanmu'], likes: ['puppet'], dislikes: ['food'] },
  qinMuyao: { loves: ['spirit_jade', 'frost_jade', 'blood_essence'], likes: ['material'], dislikes: ['herb'] },
  lanFeiyu: { loves: ['ironwood', 'thunder_eagle_feather', 'frost_pine'], likes: ['wood'], dislikes: ['pill'] },
  yeLingxi: { loves: ['thunder_eagle_bow', 'snow_lotus', 'dew_lotus'], likes: ['weapon'], dislikes: ['food'] },
  yanHongluan: { loves: ['nine_nether_flame', 'blood_essence'], likes: ['pill'], dislikes: ['manual'] },
  shiTiezhu: { loves: ['thunderwood_bark', 'ember_skewers', 'golden_silk_nanmu'], likes: ['wood'], dislikes: ['treasure'] },
};

const WANDERERS: CompanionDef[] = [
  {
    id: 'yunQingxuan', name: 'Yun Qingxuan', title: 'the Cloud Zither', icon: '🎐', kind: 'wanderer', gender: 'female', talent: 1.15,
    path: 'spell', element: 'water', root: 'earth', alignment: 'righteous',
    personality: 'Gentle and unhurried. She plays the zither to calm turbulent qi, hers and anyone else’s.',
    loves: ['spirit_spring_water', 'frost_jade'], likes: ['talisman'], dislikes: ['weapon'],
    meetText: 'Zither notes drift down from a cloud-wrapped pavilion. The player, a young woman in blue, sets the instrument aside as you arrive. Yun Qingxuan, the Cloud Zither.',
    meetHint: 'Heard while meditating in quiet places.',
  },
  {
    id: 'huaLian', name: 'Hua Lian', title: 'the Wandering Herbalist', icon: '🌿', kind: 'wanderer', gender: 'female', talent: 1,
    path: 'poison', element: 'wood', root: 'human', alignment: 'neutral',
    personality: 'Cheerful, curious and a little reckless. She tastes every herb at least once.',
    loves: ['hundred_year_ginseng', 'earth_marrow_root'], likes: ['herb'], dislikes: ['ore'],
    meetText: 'A young woman is halfway up a cliff after a rare herb, and her rope is fraying. Hua Lian, the Wandering Herbalist, grins down at you.',
    meetHint: 'Found while gathering and exploring.',
  },
  {
    id: 'fengXiao', name: 'Feng Xiao', title: 'the Laughing Blade', icon: '🍶', kind: 'wanderer', gender: 'male', talent: 1.1,
    path: 'jian', element: 'metal', root: 'earth', alignment: 'neutral',
    personality: 'Loud, generous and always hungry. He fights for the joy of it, and never holds a grudge.',
    loves: ['bloodvine_stew', 'dragon_blood_feast'], likes: ['food'], dislikes: ['manual'],
    meetText: 'A swordsman drinking alone after a fight offers you the other cup. “No one should celebrate alone.” Feng Xiao, the Laughing Blade.',
    meetHint: 'Met in the aftermath of battle.',
  },
  {
    id: 'shenYue', name: 'Shen Yue', title: 'the Moon Oracle', icon: '🌙', kind: 'wanderer', gender: 'male', talent: 1.2,
    path: 'soul', element: 'water', root: 'variant', alignment: 'neutral',
    personality: 'He speaks softly, and usually already knows what you were about to say.',
    loves: ['star_fragment', 'stele_rubbing'], likes: ['manual'], dislikes: ['food'],
    meetText: '“You are late,” says the stranger on the moonlit ridge, as if you had arranged to meet. Shen Yue, the Moon Oracle, has read your fate.',
    meetHint: 'Waits where the stars are clearest.',
  },
  {
    id: 'lanRuoxi', name: 'Lan Ruoxi', title: 'the Beast Tamer', icon: '🐺', kind: 'wanderer', gender: 'female', talent: 1.05,
    path: 'quan', element: 'earth', root: 'human', alignment: 'righteous',
    personality: 'Blunt and fiercely loyal. She trusts beasts more than people, until you earn it.',
    loves: ['egg_cloudFox', 'beast_core_2'], likes: ['egg'], dislikes: ['pill'],
    meetText: 'A wounded spirit wolf snarls between you and the woman kneeling beside it. “Easy. This one’s a friend.” Lan Ruoxi, the Beast Tamer, looks up.',
    meetHint: 'Found near the beasts of the wilds.',
  },
  {
    id: 'heiYao', name: 'Hei Yao', title: 'the Night Lotus', icon: '🪷', kind: 'wanderer', gender: 'female', talent: 1.25,
    path: 'soul', element: 'fire', root: 'variant', alignment: 'demonic',
    personality: 'Beautiful, dangerous and honest about both. She is loyal to very few, fiercely.',
    loves: ['soul_essence', 'nine_nether_flame'], likes: ['treasure'], dislikes: ['herb'],
    meetText: 'The demonic cultivators hunting you fall one by one, silently. Their killer steps out of the dark, her smile sharp: Hei Yao, the Night Lotus. “You owe me.”',
    meetHint: 'Appears when blood is spilled.',
  },

  // The next ten. Six wanderers meant a cultivator could meet the entire population of the road in
  // a single realm and then walk eight more with nobody new in them. They are drawn from across the
  // map on purpose — a harbour smuggler, a jungle gu-keeper, an ice-walker — so that travelling
  // somewhere is also how you meet somebody.
  {
    id: 'muChengfeng', name: 'Mu Chengfeng', title: 'the Ferryman of the Black Water', icon: '🛶', kind: 'wanderer', gender: 'male', talent: 1.05,
    path: 'gun', element: 'water', root: 'human', alignment: 'neutral',
    personality: 'He has poled the marsh channels for thirty years and is unimpressed by cultivators. He will still take you across.',
    loves: ['bloodvine', 'spirit_spring_water'], likes: ['wood'], dislikes: ['treasure'],
    meetText: 'The water is too deep to wade and too still to trust. A flat boat slides out of the reeds, poled by a weathered man who does not ask where you are going. Mu Chengfeng, the Ferryman of the Black Water.',
    meetHint: 'Where the water stands still and nobody walks.',
  },
  {
    id: 'anQiyue', name: 'An Qiyue', title: 'the Quiet Forge', icon: '🔨', kind: 'wanderer', gender: 'male', talent: 1.1,
    path: 'quan', element: 'metal', root: 'earth', alignment: 'righteous',
    personality: 'He speaks about four times a day and three of them are about steel. What he makes says the rest.',
    loves: ['black_iron', 'scorch_iron'], likes: ['ore'], dislikes: ['manual'],
    meetText: 'The hammer stops when you come in, which in this city is a kind of greeting. An Qiyue turns the blade over once, decides something about you, and goes back to work.',
    meetHint: 'Heard before he is seen, wherever there are furnaces.',
  },
  {
    id: 'weiZhaoyan', name: 'Wei Zhaoyan', title: 'the Nine-Spear Widow', icon: '🔱', kind: 'wanderer', gender: 'female', talent: 1.22,
    path: 'qiang', element: 'fire', root: 'variant', alignment: 'neutral',
    personality: 'She buried a sect and does not discuss it. She is better company than that makes her sound.',
    loves: ['flame_lily', 'ember_ginseng'], likes: ['weapon'], dislikes: ['pill'],
    meetText: 'Nine spears stand in the ash in a ring, and a woman sits in the middle of them eating. She nods at the tenth gap, where a spear is missing. “Sit, or pick it up.” Wei Zhaoyan, the Nine-Spear Widow.',
    meetHint: 'Found where a fight has already finished.',
  },
  {
    id: 'luoQingtian', name: 'Luo Qingtian', title: 'the Kite Rider', icon: '🪁', kind: 'wanderer', gender: 'male', talent: 1.18,
    path: 'shan', element: 'wood', root: 'earth', alignment: 'righteous',
    personality: 'Restless, delighted by weather, and entirely unable to sit still through a conversation he is enjoying.',
    loves: ['cloud_paper', 'frost_jade'], likes: ['talisman'], dislikes: ['ore'],
    meetText: 'Something enormous and paper-thin banks overhead, and a young man shouts a greeting down at you from underneath it without slowing. He lands badly, twice. Luo Qingtian, the Kite Rider.',
    meetHint: 'Seen from below, on clear days and high ground.',
  },
  {
    id: 'shangYinniang', name: 'Shang Yinniang', title: 'the Harbour Ledger', icon: '⚓', kind: 'wanderer', gender: 'female', talent: 1.12,
    path: 'bian', element: 'water', root: 'human', alignment: 'neutral',
    personality: 'She knows what every crate on the quay cost and what it is worth, and she is never the one holding it when the guard arrives.',
    loves: ['spirit_jade', 'dragon_blood_grass'], likes: ['material'], dislikes: ['manual'],
    meetText: 'A woman on the quay is arguing prices with three captains at once and winning all three arguments. She breaks off to tell you what you are about to be overcharged for. Shang Yinniang, the Harbour Ledger.',
    meetHint: 'Wherever cargo comes ashore at an odd hour.',
  },
  {
    id: 'gengWuyou', name: 'Geng Wuyou', title: 'the Ninefold Gate', icon: '🧿', kind: 'wanderer', gender: 'male', talent: 1.2,
    path: 'formation', element: 'earth', root: 'variant', alignment: 'neutral',
    personality: 'He has been drawing the same array for eleven years and says it is nearly right. He may be joking.',
    loves: ['jade_array_flag', 'earth_marrow_root'], likes: ['formation'], dislikes: ['food'],
    meetText: 'The ground ahead is covered in chalk to the horizon, and a man is on his knees at the edge of it adding one more line. “Don’t,” he says, without looking up, as your foot comes down. Geng Wuyou, the Ninefold Gate.',
    meetHint: 'Found where the qi runs wrong and somebody is studying why.',
  },
  {
    id: 'baiLuoxue', name: 'Bai Luoxue', title: 'the Ice-Walker', icon: '❄️', kind: 'wanderer', gender: 'female', talent: 1.16,
    path: 'dao', element: 'water', root: 'earth', alignment: 'righteous',
    personality: 'Calm to the point of coldness and privately very funny, which takes about a year to discover.',
    loves: ['snow_lotus', 'frost_orchid'], likes: ['herb'], dislikes: ['egg'],
    meetText: 'The tracks in the snow ahead of you are a day old and have no depth to them at all. Their owner is waiting at the ridge, entirely unbothered by the cold. Bai Luoxue, the Ice-Walker.',
    meetHint: 'Above the tree line, where sound does not carry.',
  },
  {
    id: 'tuobaYe', name: 'Tuoba Ye', title: 'the Nineleaf Keeper', icon: '🪲', kind: 'wanderer', gender: 'male', talent: 1,
    path: 'poison', element: 'wood', root: 'human', alignment: 'neutral',
    personality: 'Fond of his gu in a way that makes visitors uncomfortable. He feeds them by hand and has named all of them.',
    loves: ['gu_venom', 'jade_ginseng'], likes: ['egg'], dislikes: ['weapon'],
    meetText: 'Something with too many legs runs up your arm and off again, and a man hurries after it apologising. “She likes you. That is not always good news.” Tuoba Ye, the Nineleaf Keeper.',
    meetHint: 'Under the canopy, where everything is faintly poisonous.',
  },
  {
    id: 'qiaoWanqing', name: 'Qiao Wanqing', title: 'the Stone Reader', icon: '📜', kind: 'wanderer', gender: 'female', talent: 1.24,
    path: 'spell', element: 'earth', root: 'variant', alignment: 'righteous',
    personality: 'She would rather read the inscription than take what it guards, and has survived several expeditions that way.',
    loves: ['stele_rubbing', 'star_fragment'], likes: ['manual'], dislikes: ['food'],
    meetText: 'Someone has been copying the inscription on the broken pillar for three days, working by lamp at night. She hands you the rubbing without introducing herself. “This word is wrong. Somebody changed it.” Qiao Wanqing, the Stone Reader.',
    meetHint: 'Found on old ground, reading what is cut into it.',
  },
  {
    id: 'duZhanhun', name: 'Du Zhanhun', title: 'the Debt Collector', icon: '🗡️', kind: 'wanderer', gender: 'male', talent: 1.3,
    path: 'soul', element: 'metal', root: 'variant', alignment: 'demonic',
    personality: 'Scrupulously fair and completely without mercy, which he does not see as a contradiction.',
    loves: ['soul_essence', 'blood_essence'], likes: ['treasure'], dislikes: ['herb'],
    meetText: 'The man who has been following you for two days finally speaks. “Not you. Him.” He nods at the cultivator behind you, who has gone very still. Du Zhanhun, the Debt Collector.',
    meetHint: 'Arrives behind somebody who owes something.',
  },
];

export const COMPANIONS: CompanionDef[] = [
  ...RIVALS.map((r): CompanionDef => ({
    id: r.id, name: r.name, title: r.title, icon: r.icon, kind: 'rival', gender: r.gender, talent: r.talent, path: r.path, element: r.element,
    root: r.root, alignment: r.alignment, personality: r.personality, ...RIVAL_TASTES[r.id],
  })),
  ...WANDERERS,
];

export const COMPANION_BY_ID: Record<string, CompanionDef> = Object.fromEntries(COMPANIONS.map((c) => [c.id, c]));

/** Five rungs of the shared ramp. Highest first, because that is the order the UI reads them in. */
export const AFFINITY_STAGES = [
  { min: 80, name: 'Devoted', color: rank(4, 5) },
  { min: 60, name: 'Kindred Spirit', color: rank(3, 5) },
  { min: 40, name: 'Close', color: rank(2, 5) },
  { min: 20, name: 'Acquainted', color: rank(1, 5) },
  { min: -Infinity, name: 'Stranger', color: rank(0, 5) },
];

export function affinityStage(affinity: number) {
  return AFFINITY_STAGES.find((s) => affinity >= s.min)!;
}

export const TASTES_REVEALED_AT = 20;
export const GIFT_MAX_POINTS = 25;
export const GIFT_DISLIKE_PENALTY = 3;
export const VOW_AFFINITY = 80;
export const VOW_COST_BASE = 300;
export const VOW_KARMA_CLASH = 200;
export const RIVAL_COURT_RELATION = 30;
export const RIVAL_VOW_RELATION = 70;
export const RIVAL_BREAKUP_RELATION = -40;
export const BREAKUP_DAO_HEART = 10;

export const BOND_PER_LEVEL_SQ = 60;
export const MAX_BOND_LEVEL = 10;
export const BOND_PER_HOUR_DUAL = 30;
export const BOND_PER_GIFT_POINT = 5;
export const BOND_PER_TIME = 30;
export const BOND_PER_TRIBULATION = 80;
export const BOND_PER_KILL = 0.5;

export const HEART_LINKED_LEVEL = 3;
export const SOUL_RESONANCE_LEVEL = 6;
export const ETERNAL_VOW_LEVEL = 10;
export const ETERNAL_VOW_AFFINITY = 80;

// The deeper perks (the Dao Companion pass, approved 2026-10-29): a step for every level of the bond,
// so the years between Heart-Linked and the Eternal Vow are not empty.
export const SHARED_CRAFT_LEVEL = 2;
export const WATCHES_BACK_LEVEL = 4;
export const OWN_GIFT_LEVEL = 5;
export const ONE_BREATH_LEVEL = 7;
export const BOND_SHIELD_LEVEL = 8;
export const ONE_ROAD_LEVEL = 9;

/**
 * The bond's rates are a layer of their own (Bonds of the heart, engine/modifiers.ts): what a partner
 * and close friends give to cultivation, attack, vitality, insight and skill XP multiplies every other
 * bonus instead of joining the pile. Added in, a late cultivator's +1,000% made a partner's gifts
 * worth 1% to 4% and keeping the bond felt like busywork (the progression rework,
 * docs/PROGRESSION_REWORK.md). Dual cultivation is a little lower at the start for it (+10% where it
 * was +12% at bond 1), and the same at the top.
 */
export const DUAL_BASE_PCT = 8;
export const DUAL_PER_LEVEL_PCT = 2;
export const ONE_ROAD_PCT = 8;
/** The Eternal Vow, while you live: what the vow itself adds, apart from finding you again. */
export const ETERNAL_VOW_MODS: Modifier[] = [{ key: 'cultivationPct', value: 6 }, { key: 'maxHpPct', value: 6 }];

export const BOND_PERKS = [
  { level: 1, name: 'Dual Cultivation', text: 'Meditate together: ×1.10 cultivation at bond 1, ×1.28 at bond 10, more when your elements agree; steadier base, calmer qi.' },
  { level: 1, name: 'Stands in the Storm', text: 'Takes part of every tribulation bolt.' },
  { level: 1, name: 'Fights Beside You', text: 'Strikes alongside you in combat and world boss assaults.' },
  { level: SHARED_CRAFT_LEVEL, name: 'Shared Craft', text: '×1.05 skill XP: an extra pair of hands at every station.' },
  { level: HEART_LINKED_LEVEL, name: 'Heart-Linked', text: 'Your partner’s presence steadies you against heart demons.' },
  { level: WATCHES_BACK_LEVEL, name: 'Watches Your Back', text: '×1.08 max vitality.' },
  { level: OWN_GIFT_LEVEL, name: 'Their Own Gift', text: 'What they are best at, shared with you.' },
  { level: SOUL_RESONANCE_LEVEL, name: 'Soul Resonance', text: '+5 luck and ×1.10 Dao insight.' },
  { level: ONE_BREATH_LEVEL, name: 'One Breath', text: '+3% breakthrough chance.' },
  { level: BOND_SHIELD_LEVEL, name: 'Shield of the Bond', text: '+8% tribulation resistance.' },
  { level: ONE_ROAD_LEVEL, name: 'Two Daos, One Road', text: '×1.08 cultivation at all times, together or apart.' },
  { level: ETERNAL_VOW_LEVEL, name: 'Eternal Vow', text: '×1.06 cultivation and vitality while you live, and your partner will find you again in your next life.' },
];

/** What each of the cast is best at, given to the one bound to them (Their Own Gift). */
const OWN_GIFT: Record<string, Modifier> = {
  yunQingxuan: { key: 'turbulenceDecayPct', value: 15 },
  huaLian: { key: 'gatherYieldPct', value: 10 },
  fengXiao: { key: 'attackPct', value: 8 },
  shenYue: { key: 'opportunityChancePct', value: 10 },
  lanRuoxi: { key: 'lootChancePct', value: 10 },
  heiYao: { key: 'attackPct', value: 8 },
  muChengfeng: { key: 'hpRegenPct', value: 10 },
  anQiyue: { key: 'craftQualityFlat', value: 2 },
  weiZhaoyan: { key: 'accuracyPct', value: 10 },
  luoQingtian: { key: 'evasionPct', value: 10 },
  shangYinniang: { key: 'preserveChancePct', value: 5 },
  gengWuyou: { key: 'acupointChancePct', value: 10 },
  baiLuoxue: { key: 'tribulationResistPct', value: 8 },
  tuobaYe: { key: 'toxicityThreshold', value: 10 },
  qiaoWanqing: { key: 'insightPct', value: 8 },
  duZhanhun: { key: 'lootChancePct', value: 10 },
};

/** A rival bound to you gives what their element is good for. */
const ELEMENT_GIFT: Record<string, Modifier> = {
  metal: { key: 'attackPct', value: 8 },
  wood: { key: 'hpRegenPct', value: 10 },
  water: { key: 'insightPct', value: 8 },
  fire: { key: 'attackPct', value: 8 },
  earth: { key: 'physiquePct', value: 8 },
  lightning: { key: 'accuracyPct', value: 10 },
  ice: { key: 'tribulationResistPct', value: 8 },
  wind: { key: 'evasionPct', value: 10 },
};

/** Their Own Gift: what this person brings to the one bound to them. */
export function ownGift(def: Pick<CompanionDef, 'id' | 'element'>): Modifier {
  return OWN_GIFT[def.id] ?? ELEMENT_GIFT[def.element ?? ''] ?? { key: 'cultivationPct', value: 5 };
}

/** The most of one thing you can hand over at once. Beyond this it stops reading as a gift. */
export const MAX_GIFT_QTY = 20;
