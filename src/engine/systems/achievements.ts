import { ACHIEVEMENT_BY_ID, ACHIEVEMENTS, FOUND_RACES, LAMPS, TUNE_SLOTS, type AchievementDef } from '../../data/achievements';
import { titleName } from '../../data/titles';
import type { GameContext, GameState } from '../state';
import { amount } from '../numText';
import { wallClock } from '../clock';
import { raceFound } from './races';
import { worldsLit } from './worlds';
import { attunedTreasures, slotCount } from './treasures';
import { TREASURE_BY_ID } from '../../data/treasures';

// Achievements. See docs/SPEC.md (M7) §3.

// Many Forms of Life counts the races found (systems/races.ts). The data file cannot import that
// system without a load cycle, so its count is filled in here.
const racesFound = (s: GameState) => FOUND_RACES.filter((r) => raceFound(s, r.id));
ACHIEVEMENT_BY_ID.manyForms.progress = (s) => [racesFound(s).length, FOUND_RACES.length];
ACHIEVEMENT_BY_ID.manyForms.missing = (s) => FOUND_RACES.filter((r) => !raceFound(s, r.id)).map((r) => r.name);
// Lamps in the Firmament counts the worlds of the game's own Daos lit (systems/worlds.ts), for the same reason.
ACHIEVEMENT_BY_ID.lampsFirmament.progress = (s) => [worldsLit(s).main, LAMPS];
// Treasures in Tune: every attunement place filled, at least TUNE_SLOTS, all of one element (systems/treasures.ts).
ACHIEVEMENT_BY_ID.treasuresInTune.progress = (s) => {
  const places = slotCount(s);
  const held = attunedTreasures(s);
  const elements = new Set<string | undefined>(held.map((t) => TREASURE_BY_ID[t.defId]?.element));
  return [places >= TUNE_SLOTS && held.length === places && elements.size === 1 && !elements.has(undefined) ? 1 : 0, 1];
};
ACHIEVEMENT_BY_ID.faceBeyondGate.progress = (s) => [Math.min(1, racesFound(s).length), 1];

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
