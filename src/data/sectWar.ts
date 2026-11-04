import { isUpperSect, SECT_BY_ID, SECTS } from './sects';
import type { RootGrade } from './types';

// Sect wars. See docs/SPEC.md (M5) §4.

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

/**
 * The enemy's disciples, the first four battles of a day. They are cultivators on the world's clock
 * like the rivals (engine/systems/rivals.ts, npcProgress), not copies of you: an outer disciple of
 * four roots walks slowly, a core disciple of one root fast. Fall behind and the war gets hard; get
 * ahead and it gets easy, and pays for the realm of whoever you actually beat.
 */
export const WAR_DISCIPLES: { title: string; talent: number; root: RootGrade }[] = [
  { title: 'Outer Disciple', talent: 0.9, root: 'mixed' },
  { title: 'Inner Disciple', talent: 1, root: 'human' },
  { title: 'Senior Inner Disciple', talent: 1.05, root: 'earth' },
  { title: 'Core Disciple', talent: 1.1, root: 'heavenly' },
];

/** Monday-based week number since the epoch. */
export function weekIndex(now: number): number {
  return Math.floor((now / 86_400_000 + 3) / 7);
}

/** Righteous sects fight the demonic; the demonic alternate between righteous foes; neutral sects rotate. */
export function enemySectFor(sectId: string, week: number): string {
  const sect = SECT_BY_ID[sectId];
  // Wars are fought in the sect's own world: the Upper Lands' sects among themselves.
  const land = SECTS.filter((s) => s.id !== sectId && isUpperSect(s) === isUpperSect(sect));
  const want = sect.alignment === 'righteous' ? 'demonic' : sect.alignment === 'demonic' ? 'righteous' : null;
  const candidates = want ? land.filter((s) => s.alignment === want) : land;
  return candidates[week % candidates.length].id;
}
