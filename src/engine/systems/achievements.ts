import { ACHIEVEMENTS, type AchievementDef } from '../../data/achievements';
import { titleName } from '../../data/titles';
import type { GameContext, GameState } from '../state';
import { amount } from '../numText';
import { wallClock } from '../clock';

// Achievements. See docs/SPEC.md (M7) §3.

export function achievementProgress(state: GameState, def: AchievementDef): { value: number; target: number; done: boolean } {
  const [value, target] = def.progress(state);
  return { value: Math.max(0, Math.min(value, target)), target, done: value >= target };
}

/** Unlock every achievement whose condition is met, granting its Dao Imprints once. */
export function checkAchievements(g: GameContext, now = wallClock()): string[] {
  const s = g.state;
  if (!s.created) return [];
  const unlocked: string[] = [];
  for (const def of ACHIEVEMENTS) {
    if (s.legacy.achievements[def.id]) continue;
    const [value, target] = def.progress(s);
    if (value < target) continue;
    s.legacy.achievements[def.id] = now;
    s.legacy.imprints += def.imprints;
    s.legacy.totalImprints += def.imprints;
    unlocked.push(def.id);
    const title = def.title ? titleName(def.id, s.player.gender) : null;
    g.log(`🏅 Achievement unlocked: ${def.name} (+${amount(def.imprints)} Dao Imprints)${title ? `, and the title ${title}, to wear from your Character page` : ''}`, 'realm');
  }
  return unlocked;
}
