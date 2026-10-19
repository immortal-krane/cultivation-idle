import type { BaseElement, PathId, RootGrade } from './types';

/**
 * The Upper Slab (the Martial Stage pass, 2026-10-19; the owner's choice). The regional stele holds
 * you and six rivals, and a cultivator who has passed them all had nowhere left to climb. Up in the
 * Upper Lands a second slab names thirty cultivators of the immortal realms. They walk the same road
 * as everyone, on the same clock (systems/rivals.ts, referenceProgressAt): `ahead` is how far past
 * Spirit Severing each stood the day the slab first opened to you, so the top names stay out of
 * reach for a long while and the bottom few can be beaten on the first day.
 */
export interface UpperNameDef {
  id: string;
  name: string;
  epithet: string;
  gender: 'male' | 'female';
  element: BaseElement;
  path: PathId;
  root: RootGrade;
  talent: number;
  /** Realms past Spirit Severing when the slab first opens to you (negative: still below it). */
  ahead: number;
}

const n = (
  id: string,
  name: string,
  epithet: string,
  gender: 'male' | 'female',
  element: BaseElement,
  path: PathId,
  root: RootGrade,
  talent: number,
  ahead: number,
): UpperNameDef => ({ id, name, epithet, gender, element, path, root, talent, ahead });

export const UPPER_NAMES: UpperNameDef[] = [
  n('yanJiuxiao', 'Yan Jiuxiao', 'the Sword Beyond the Ninth Heaven', 'male', 'metal', 'jian', 'heavenly', 1.3, 4.6),
  n('baiLiuli', 'Bai Liuli', 'the Glass Lotus', 'female', 'water', 'shan', 'heavenly', 1.25, 4.3),
  n('tuobaHeng', 'Tuoba Heng', 'the Mountain That Walks', 'male', 'earth', 'gun', 'variant', 1.2, 4.0),
  n('qinWuyou', 'Qin Wuyou', 'Who Has Never Worried', 'female', 'fire', 'soul', 'heavenly', 1.2, 3.7),
  n('zhuQueshan', 'Zhu Queshan', 'the Vermilion Fan', 'male', 'fire', 'shan', 'variant', 1.15, 3.4),
  n('lanXuehen', 'Lan Xuehen', 'the Snow Scar', 'female', 'water', 'dao', 'variant', 1.15, 3.2),
  n('situMo', 'Situ Mo', 'the Ink Spear', 'male', 'wood', 'qiang', 'earth', 1.2, 3.0),
  n('heLianyue', 'Helian Yue', 'the Moon Over the Pass', 'female', 'metal', 'bian', 'variant', 1.1, 2.8),
  n('feiHuangquan', 'Fei Huangquan', 'Back From the Yellow Springs', 'male', 'earth', 'soul', 'earth', 1.15, 2.6),
  n('kongXiaoling', 'Kong Xiaoling', 'the Small Bell', 'female', 'metal', 'quan', 'heavenly', 1.05, 2.4),
  n('weiChijian', 'Wei Chijian', 'the Red Sword of Wei', 'male', 'fire', 'jian', 'earth', 1.1, 2.2),
  n('yuQingci', 'Yu Qingci', 'the Celadon', 'female', 'wood', 'shan', 'earth', 1.1, 2.0),
  n('gongsunBa', 'Gongsun Ba', 'Who Breaks Gates', 'male', 'earth', 'quan', 'variant', 1.0, 1.85),
  n('mingYao', 'Ming Yao', 'the Lamp in the Rain', 'female', 'fire', 'dao', 'earth', 1.05, 1.7),
  n('xiahouLie', 'Xiahou Lie', 'the Last Summer', 'male', 'fire', 'qiang', 'human', 1.15, 1.55),
  n('shenYinu', 'Shen Yinu', 'the Hidden Thread', 'female', 'water', 'bian', 'earth', 1.0, 1.4),
  n('duguYun', 'Dugu Yun', 'the Lone Cloud', 'male', 'metal', 'jian', 'variant', 0.95, 1.25),
  n('liuWanqing', 'Liu Wanqing', 'Ten Thousand Acres', 'female', 'wood', 'gun', 'human', 1.1, 1.1),
  n('nalanJue', 'Nalan Jue', 'the Severed Branch', 'male', 'wood', 'dao', 'earth', 1.0, 0.95),
  n('ouyangShui', 'Ouyang Shui', 'the Still Water', 'female', 'water', 'soul', 'human', 1.05, 0.8),
  n('jiangTiezhu', 'Jiang Tiezhu', 'the Iron Pillar', 'male', 'metal', 'gun', 'human', 1.0, 0.65),
  n('suLianhua', 'Su Lianhua', 'the Lotus Fist', 'female', 'water', 'quan', 'earth', 0.95, 0.5),
  n('huangfuZhan', 'Huangfu Zhan', 'the War Drum', 'male', 'earth', 'qiang', 'human', 0.95, 0.4),
  n('tangYuer', 'Tang Yuer', 'the Jade Whip', 'female', 'metal', 'bian', 'human', 0.95, 0.3),
  n('fengWuji', 'Feng Wuji', 'the Boundless Wind', 'male', 'wood', 'shan', 'human', 0.9, 0.2),
  n('luoQiuyu', 'Luo Qiuyu', 'the Autumn Rain', 'female', 'water', 'jian', 'mixed', 1.0, 0.1),
  n('caoMeng', 'Cao Meng', 'Who Dreamed He Was Strong', 'male', 'fire', 'quan', 'mixed', 0.95, 0.0),
  n('yinSuyi', 'Yin Suyi', 'the Plain Robe', 'female', 'earth', 'dao', 'human', 0.9, -0.1),
  n('guTieshan', 'Gu Tieshan', 'the Iron Mountain', 'male', 'metal', 'qiang', 'mixed', 0.9, -0.2),
  n('moXiaoyao', 'Mo Xiaoyao', 'the Carefree', 'female', 'wood', 'soul', 'mixed', 0.9, -0.3),
];

export const UPPER_NAME_BY_ID: Record<string, UpperNameDef> = Object.fromEntries(UPPER_NAMES.map((u) => [u.id, u]));

/** Bands on the Upper Slab, as the regional slab has (data/stele.ts, STELE_TIERS). */
export const UPPER_TIERS: { max: number; name: string; description: string }[] = [
  { max: 1, name: 'First Under Heaven', description: 'Every cultivator in the Upper Lands knows the name, and half of them are training to cut it out.' },
  { max: 10, name: 'The Ten', description: 'Spoken of in the teahouses of every town above the clouds.' },
  { max: 20, name: 'The Twenty', description: 'Strong enough that sects send letters.' },
  { max: 99, name: 'Below the Twenty', description: 'Cut into the slab of the immortal realms, which is something.' },
];

export function upperTier(place: number): (typeof UPPER_TIERS)[number] {
  return UPPER_TIERS.find((t) => place <= t.max) ?? UPPER_TIERS[UPPER_TIERS.length - 1];
}

/** Challenges a day on the Upper Slab, and how many names above you can be named. */
export const UPPER_CHALLENGES_PER_DAY = 3;
export const UPPER_REACH = 3;
/** Days between the names below you coming up to try your place. */
export const UPPER_DEFEND_DAYS = 10;

/**
 * A month's purse for a place on either slab, as a share of the duel wager at your realm (data/stele.ts,
 * wagerFor; about seventy kills at your realm). A month is two real hours: the First Name's purse is
 * worth having and a small part of what the hunt pays in the same time.
 */
export const STELE_PURSE_SHARE: Record<string, number> = { 'First Name': 0.5, 'Upper Cut': 0.25, 'Middle Cut': 0.1 };
export const UPPER_PURSE_SHARE: Record<string, number> = { 'First Under Heaven': 2, 'The Ten': 1, 'The Twenty': 0.5, 'Below the Twenty': 0.2 };
