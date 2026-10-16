import type { GameState } from '../engine/state';
import { ACHIEVEMENTS, type AchievementDef } from './achievements';

/**
 * Titles (Roadmap stage 4, a player's suggestion): a name the world knows you by, worn beside your
 * own. Each is earned by an achievement (data/achievements.ts, TITLE_OF) and kept through rebirth,
 * as achievements are. You wear one at a time, chosen on the Character page; it shows under your
 * name there, in a fight and on the Martial Stage's slab, and people in the towns you walk through
 * sometimes know you by it (world3d/talk.ts).
 *
 * A title is honour only: it changes no number. Worn for what it says about you.
 */

export interface TitleDef {
  /** The achievement that earns it, whose id it shares. */
  id: string;
  achievement: AchievementDef;
  /** A man's, then a woman's (the same for most). */
  names: [string, string];
}

export const TITLES: TitleDef[] = ACHIEVEMENTS.flatMap((a) =>
  a.title ? [{ id: a.id, achievement: a, names: typeof a.title === 'string' ? [a.title, a.title] : a.title } as TitleDef] : [],
);

export const TITLE_BY_ID: Record<string, TitleDef> = Object.fromEntries(TITLES.map((t) => [t.id, t]));

/** The title's name for this cultivator: "Patriarch" or "Matriarch". */
export function titleName(id: string, gender: GameState['player']['gender']): string {
  const t = TITLE_BY_ID[id];
  if (!t) return '';
  return gender === 'female' ? t.names[1] : t.names[0];
}

export function titleEarned(state: GameState, id: string): boolean {
  return !!TITLE_BY_ID[id] && !!state.legacy.achievements[id];
}

/** The titles this cultivator may wear, in the order of the achievements that earn them. */
export function earnedTitles(state: GameState): TitleDef[] {
  return TITLES.filter((t) => state.legacy.achievements[t.id]);
}

/** The title being worn, by name, or null: none chosen, or one no longer earned. */
export function wornTitle(state: GameState): string | null {
  const id = state.player.title;
  return id && titleEarned(state, id) ? titleName(id, state.player.gender) : null;
}

/**
 * How rare a title is, by the reward of the deed that earns it (the achievement's imprints): plain,
 * then jade, violet, and gold for the hardest, which shimmers (a player's ask: a title with its own
 * colour and a little motion).
 */
export type TitleTier = 'plain' | 'jade' | 'violet' | 'gold';
export function titleTier(id: string): TitleTier {
  const imprints = TITLE_BY_ID[id]?.achievement.imprints ?? 0;
  return imprints >= 15 ? 'gold' : imprints >= 10 ? 'violet' : imprints >= 6 ? 'jade' : 'plain';
}

/** The id of the title being worn, or null. */
export function wornTitleId(state: GameState): string | null {
  const id = state.player.title;
  return id && titleEarned(state, id) ? id : null;
}
