import { SECT_BY_ID, SECTS } from './sects';

// Sect wars. See docs/M5_SPEC.md §4.

export const WAR_BATTLES_PER_DAY = 5;
export const WAR_MERIT_PER_WIN = 20;
export const WAR_MERIT_PER_LOSS = 5;
export const WAR_LOSS_DAMAGE_PCT = 0.2;
export const WAR_CHEST_THRESHOLD = 100;

/** Each sect's champion in wars (a named rival). */
export const SECT_CHAMPIONS: Record<string, string> = {
  azureCloud: 'linTian',
  nineStar: 'suMeiyue',
  hundredPills: 'moQingyu',
  bloodMoon: 'xueWuhen',
  heavenlyThunder: 'guYan',
  myriadBeast: 'baiShou',
};

export const DISCIPLE_TITLES = ['Outer Disciple', 'Inner Disciple', 'Inner Disciple', 'Core Disciple'];

/** Monday-based week number since the epoch. */
export function weekIndex(now: number): number {
  return Math.floor((now / 86_400_000 + 3) / 7);
}

/** Righteous sects fight the demonic; the demonic alternate between righteous foes; neutral sects rotate. */
export function enemySectFor(sectId: string, week: number): string {
  const sect = SECT_BY_ID[sectId];
  if (sect.alignment === 'righteous') return 'bloodMoon';
  const candidates = SECTS.filter((s) => s.id !== sectId && (sect.alignment === 'demonic' ? s.alignment === 'righteous' : true));
  return candidates[week % candidates.length].id;
}
