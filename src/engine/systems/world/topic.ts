// Something known (data/steamWorks.ts, TopicDef): learned from a book, a person or a place, and of use in another. It is a word in a
// list and gives nothing by itself. Whether a topic exists is for the caller, who has the words.
import type { GameState } from '../../state';
import { isKey, WORLD_MOST } from './state';

export const knowsTopic = (s: GameState, id: string): boolean => s.kept.world.topics.includes(id);
/** Says whether it is new to them. */
export function learnTopic(s: GameState, id: string): boolean {
  const { topics } = s.kept.world;
  if (!isKey(id) || topics.includes(id) || topics.length >= WORLD_MOST) return false;
  topics.push(id);
  return true;
}
