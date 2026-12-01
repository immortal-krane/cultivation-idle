import { DAO_IDEAS, IDEA_LEVELS, IDEA_REALMS, WHOLE_DAO, type DaoIdea } from '../../data/daoIdeas';
import { ALL_DAO_ORDER, DAOS, DAO_LEVEL_NAMES, type DaoId } from '../../data/daos';
import { realmTitle } from '../../data/realms';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { playerStats } from '../stats';

// The five ideas of every Dao (data/daoIdeas.ts, roadmap stage 54, Release 3). A layer over the Dao's
// levels: each idea understood once, in the order you choose, kept in every life after
// (`legacy.daoIdeas`), and counted as far as the Dao's level and your realm reach this life.

/** The ideas understood in this Dao, by index, in the order they were understood. */
export function understoodIdeas(state: GameState, id: DaoId): number[] {
  return state.legacy.daoIdeas?.[id] ?? [];
}

/** How many ideas this Dao can hold now: as many as both its level and your realm allow. */
export function ideaRoom(state: GameState, id: DaoId): number {
  const level = state.daos[id]?.level ?? 0;
  const byLevel = IDEA_LEVELS.filter((l) => level >= l).length;
  const byRealm = IDEA_REALMS.filter((r) => state.player.realm >= r).length;
  return Math.min(byLevel, byRealm);
}

/** The ideas that count this life: the first ones understood, as many as there is room for. */
export function activeIdeas(state: GameState, id: DaoId): number[] {
  return understoodIdeas(state, id).slice(0, ideaRoom(state, id));
}

/** All five understood and counted: the Dao is whole. */
export function isWhole(state: GameState, id: DaoId): boolean {
  return activeIdeas(state, id).length === DAO_IDEAS[id].length;
}

export function wholeDaos(state: GameState): DaoId[] {
  return ALL_DAO_ORDER.filter((id) => isWhole(state, id));
}

/** What the next idea in this Dao waits on, or null when one can be understood now. */
export function nextIdeaBlocker(state: GameState, id: DaoId): string | null {
  const have = understoodIdeas(state, id).length;
  if (have >= DAO_IDEAS[id].length) return 'All five are understood';
  const room = ideaRoom(state, id);
  if (have < room) return null;
  const level = state.daos[id]?.level ?? 0;
  const needLevel = IDEA_LEVELS[have];
  const needRealm = IDEA_REALMS[have];
  // Both must be met (Dreamare, 2026-11-29: level 8 said only "opens at Unity with the Dao", and Unity
  // alone did not open it before Earth Immortal).
  if (level < needLevel) {
    const realmToo = state.player.realm < needRealm ? `, in ${realmTitle(needRealm)} or above` : '';
    return `The ${['first', 'second', 'third', 'fourth', 'fifth'][have]} idea opens at ${DAO_LEVEL_NAMES[needLevel]}${realmToo}`;
  }
  return `Your realm holds ${room} ${room === 1 ? 'idea' : 'ideas'} in a Dao; ${realmTitle(needRealm)} holds more`;
}

/** Understand one of a Dao's ideas, chosen by its index. True if it was understood. */
export function graspIdea(g: GameContext, id: DaoId, index: number): boolean {
  const s = g.state;
  const ideas = DAO_IDEAS[id];
  const have = understoodIdeas(s, id);
  if (!ideas?.[index] || have.includes(index) || nextIdeaBlocker(s, id)) return false;
  s.legacy.daoIdeas = { ...(s.legacy.daoIdeas ?? {}), [id]: [...have, index] };
  const idea = ideas[index];
  g.log(`☯️ You understand ${idea.name}, one of the five ideas of the ${DAOS[id].name}.`, 'success');
  if (isWhole(s, id)) g.log(`☯️ The ${DAOS[id].name} is whole. Once a fight, at your lowest, it will answer.`, 'realm');
  g.invalidate();
  return true;
}

/** Every counted idea's bonus, as one source. */
export function ideaModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const mods: Modifier[] = [];
  const ideas = state.legacy.daoIdeas;
  if (!ideas) return [];
  for (const id of Object.keys(ideas) as DaoId[]) {
    if (!DAO_IDEAS[id]) continue;
    for (const i of activeIdeas(state, id)) {
      const idea: DaoIdea | undefined = DAO_IDEAS[id][i];
      if (idea) mods.push(idea.modifier);
    }
  }
  return mods.length ? [{ source: 'The ideas of your Daos', modifiers: mods }] : [];
}

/** How much harder a whole Dao's answer makes your blows, for the whole Daos you have. */
export function wholeAnswerPct(count: number): number {
  return Math.min(WHOLE_DAO.maxPct, count * WHOLE_DAO.perDaoPct);
}

export const WHOLE_BUFF_ID = 'wholeDaoAnswers';

/**
 * A blow has left you low: if you have a whole Dao and it has not answered this fight, it answers now.
 * Your blows land harder for a while, and it takes a share of your qi. True if it answered.
 */
export function wholeDaoAnswers(g: GameContext, alreadyThisFight: boolean): boolean {
  const s = g.state;
  if (alreadyThisFight || s.player.hp <= 0) return false;
  const stats = playerStats(s, g.mods());
  if (s.player.hp >= stats.maxHp * WHOLE_DAO.below) return false;
  const count = wholeDaos(s).length;
  if (!count) return false;
  const pct = wholeAnswerPct(count);
  s.player.qi = Math.max(0, s.player.qi - s.player.qi * WHOLE_DAO.qiShare);
  s.buffs = s.buffs.filter((b) => b.id !== WHOLE_BUFF_ID);
  s.buffs.push({ id: WHOLE_BUFF_ID, name: 'The Dao Answers', kind: 'technique', modifiers: [{ key: 'attackMorePct', value: pct }], remainingSec: WHOLE_DAO.sec });
  g.log(`☯️ At your lowest, the Dao answers: your blows land ${pct}% harder for ${WHOLE_DAO.sec} seconds, and it takes a third of your qi.`, 'success');
  g.invalidate();
  return true;
}
