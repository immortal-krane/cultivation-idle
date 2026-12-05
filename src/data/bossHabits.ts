import type { DamageType, MonsterDef } from './types';

/**
 * Boss habits (roadmap stage 35, release 2; the owner's choices of 2026-11-10). Every boss and realm
 * lord has one, read from its element and the kind of blow it deals, and each is answered by a
 * different part of a build: a prepared cultivator still wins, and an unprepared one learns why not.
 */
export type HabitId = 'venomTide' | 'stoneShell' | 'soulBacklash' | 'lastStand';

export interface HabitDef {
  id: HabitId;
  name: string;
  /** What it does, in one line. */
  line: string;
  /** What answers it. */
  answer: string;
}

/** Venom tide: a stack every this many seconds, each draining this share of your vitality a second. */
export const TIDE_EVERY_SEC = 8;
export const TIDE_MAX_STACKS = 5;
export const TIDE_DRAIN_PCT = 0.5;
/**
 * Stone shell: every this many seconds, for this long, a blow does only this share of its damage, by
 * its kind. A share of the damage, not more guard: past Nascent Soul a lord's guard already stops all
 * that a guard can, and a harder one changed nothing (measured 2026-11-12).
 */
export const SHELL_EVERY_SEC = 12;
export const SHELL_SEC = 4;
export const SHELL_TAKES: Record<DamageType, number> = { physical: 0.3, qi: 0.55, soul: 0.8 };
/** Soul backlash: an art cast within this long of the last one costs you this share of its blow. */
export const BACKLASH_WINDOW_SEC = 3;
export const BACKLASH_SHARE = 0.4;
/** Last stand: below this share of its health, it strikes this much faster. */
export const LAST_STAND_BELOW = 0.3;
export const LAST_STAND_SPEED = 1.5;

export const HABITS: Record<HabitId, HabitDef> = {
  venomTide: {
    id: 'venomTide',
    name: 'Venom tide',
    line: `Every ${TIDE_EVERY_SEC}s its venom rises in you, up to ${TIDE_MAX_STACKS} times, each draining ${TIDE_DRAIN_PCT}% of your vitality a second. It wears you thin; its blows finish you. Any healing pill or dish you take washes the venom out.`,
    answer: 'Vitality regeneration, lifesteal and healing pills on auto-heal.',
  },
  stoneShell: {
    id: 'stoneShell',
    name: 'Stone shell',
    line: `Every ${SHELL_EVERY_SEC}s it hardens for ${SHELL_SEC}s: physical blows do ${Math.round(SHELL_TAKES.physical * 100)}% of their damage, qi blows ${Math.round(SHELL_TAKES.qi * 100)}%, soul blows ${Math.round(SHELL_TAKES.soul * 100)}%. A stun or an art that breaks armour cracks the shell.`,
    answer: 'Stuns and armour-breaking arts, which crack it, and qi or soul blows, which it stops less.',
  },
  soulBacklash: {
    id: 'soulBacklash',
    name: 'Soul backlash',
    line: `An art cast within ${BACKLASH_WINDOW_SEC}s of your last one strikes back at you, for ${Math.round(BACKLASH_SHARE * 100)}% of its blow.`,
    answer: 'Soul defence, and a belt whose arts take turns: fewer arts, or rules that hold some back.',
  },
  lastStand: {
    id: 'lastStand',
    name: 'Last stand',
    line: `Below ${Math.round(LAST_STAND_BELOW * 100)}% of its health it strikes ${LAST_STAND_SPEED} times as fast.`,
    answer: 'A finisher saved for the end, burst damage, and stuns.',
  },
};

/** A boss's habit, or null for an ordinary beast. */
export function habitOf(m: Pick<MonsterDef, 'boss' | 'element' | 'damageType'>): HabitId | null {
  if (!m.boss) return null;
  if (m.damageType === 'soul') return 'soulBacklash';
  if (m.element === 'earth' || m.element === 'metal') return 'stoneShell';
  // Ice was water until roadmap stage 65, and its bosses keep the habit they had.
  if (m.element === 'wood' || m.element === 'water' || m.element === 'ice') return 'venomTide';
  return 'lastStand';
}
