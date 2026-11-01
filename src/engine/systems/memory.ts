import type { DaoId } from '../../data/daos';
import type { SkillId } from '../../data/types';
import type { GameState } from '../state';

// Muscle Memory and Dao Memory (data/legacy.ts): a new life learns what an old one knew again
// quickly, up to where the old one stopped, and at the ordinary pace past it. It was a share of the
// old XP kept, and a player saw a level-80 craft and a whole Dao to grind again every life, five
// lives for an achievement (mrityunjay's report): coming back is quick now, going further is not.

/** How much faster per rank, on top of the ordinary pace: ×13 at Muscle Memory's 6, ×11 at Dao Memory's 5. */
export const CATCH_UP_PER_RANK = 2;

function catchUp(rank: number, behind: boolean): number {
  return rank > 0 && behind ? 1 + CATCH_UP_PER_RANK * rank : 1;
}

/** What a skill's XP is multiplied by: more while it is short of the most a past life gave it. */
export function skillCatchUp(state: GameState, skill: SkillId): number {
  const most = state.legacy.remembered?.skills[skill] ?? 0;
  return catchUp(state.legacy.perks.skillRetention ?? 0, state.skills[skill].xp < most);
}

/** What a Dao's insight is multiplied by: more while it is below the level a past life reached. */
export function daoCatchUp(state: GameState, dao: DaoId): number {
  const most = state.legacy.remembered?.daos[dao] ?? 0;
  return catchUp(state.legacy.perks.daoMemory ?? 0, (state.daos[dao]?.level ?? 0) < most);
}

/** The furthest each skill and Dao has been, this life's included: what the next life will remember. */
export function rememberLife(state: GameState): GameState['legacy']['remembered'] {
  const old = state.legacy.remembered ?? { skills: {}, daos: {} };
  const skills = { ...old.skills };
  for (const [id, s] of Object.entries(state.skills) as [SkillId, { xp: number }][]) skills[id] = Math.max(skills[id] ?? 0, s.xp);
  const daos = { ...old.daos };
  for (const [id, d] of Object.entries(state.daos) as [DaoId, { level: number }][]) daos[id] = Math.max(daos[id] ?? 0, d.level);
  return { skills, daos };
}
