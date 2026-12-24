// A course run again and again (data/steamWorks.ts, CourseDef): the best of it, how often, and the tier reached. What a tier gives is
// given once, the first time it is reached; all below it that were jumped over are given with it.
import type { CourseDef } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../state';
import { gainAt } from '../knownGain';
import { isKey, WORLD_MOST } from './state';

export interface Run { score: number; tier: number; was: number; best: boolean; said: string[] }
export const courseOf = (s: GameState, id: string): { best: number; runs: number; tier: number } => (Object.hasOwn(s.kept.world.courses, id) ? s.kept.world.courses[id] : { best: 0, runs: 0, tier: 0 });
/** How far down the list of tiers this run comes: 0 is none of them. */
export function tierOf(def: CourseDef, score: number): number {
  const i = def.tiers.findLastIndex((t) => (def.by === 'time' ? score > 0 && score <= (t.within ?? 0) : score >= (t.marks ?? Infinity)));
  return i + 1;
}
/** Write a run down. `score`: seconds, or marks reached. */
export function ranCourse(g: GameContext, id: string, def: CourseDef, score: number): Run {
  const s = g.state, had = courseOf(s, id), all = s.kept.world.courses;
  const none: Run = { score, tier: had.tier, was: had.tier, best: false, said: [] };
  if (s.legacy.seasonal || !isKey(id) || !(score >= 0) || !Number.isFinite(score) || (!Object.hasOwn(all, id) && Object.keys(all).length >= WORLD_MOST)) return none;
  const best = !had.runs || (def.by === 'time' ? score < had.best : score > had.best);
  const tier = Math.max(had.tier, tierOf(def, score));
  all[id] = { best: best ? score : had.best, runs: had.runs + 1, tier };
  const said: string[] = [];
  for (let t = had.tier + 1; t <= tier; t++) { const gain = def.tiers[t - 1].gives; if (gain) said.push(...gainAt(g, `${id}.t${t}`, gain)); }
  g.invalidate();
  return { score, tier, was: had.tier, best, said };
}
