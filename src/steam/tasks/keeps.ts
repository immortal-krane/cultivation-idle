// What a keepsake is good for (tasks/types.ts, KeepUse). None of it is a number: it is shown to somebody, opens something, stands
// on a shelf at home, marks a place on the map, or is one of a set somebody asks after. The words are the task's, and that it was
// used is one step in the save's store, under the task's name with ".used" after it, so the next life remembers it too.
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { choiceAt, stepOf } from '../../engine/systems/known';
import { TASK_BY_ID } from './list';
import { choiceName, keepOf } from './run';
import type { KeepUse, Task } from './types';

const oneUse = (u: KeepUse | Record<string, KeepUse>): u is KeepUse => typeof (u as KeepUse).is === 'string';
/** Every use a task's keepsake can have, with the answer it belongs to ('' when it has one name whatever was answered). */
export const usesOf = (t: Task): [string, KeepUse][] => (!t.use ? [] : oneUse(t.use) ? [['', t.use]] : Object.entries(t.use));
/** The names of a task's keepsake that have no use. */
export function idle(t: Task): string[] {
  if (!t.keep) return [];
  if (!t.use) return typeof t.keep === 'string' ? [t.keep] : Object.values(t.keep);
  return oneUse(t.use) || typeof t.keep === 'string' ? [] : Object.entries(t.keep).filter(([k]) => !Object.hasOwn(t.use!, k)).map(([, name]) => name);
}

/** What theirs is good for, or null: they have none, or it is only to look at. */
export function goodFor(s: GameState, t: Task): KeepUse | null {
  if (!t.use || !keepOf(s, t)) return null;
  if (oneUse(t.use)) return t.use;
  const chose = choiceAt(s, choiceName(t, t.parts.findLastIndex((p) => p.is === 'choose')));
  return Object.hasOwn(t.use, chose) ? t.use[chose] : null;
}
const usedName = (id: string): string => `${id}.used`;
export const isUsed = (s: GameState, id: string): boolean => stepOf(s, usedName(id)) > 0;
export const noteUsed = (g: Game, id: string): boolean => g.rememberStep(usedName(id), 1);

/** Every keepsake of theirs with a use of this kind. */
export function theirs<K extends KeepUse['is']>(s: GameState, is: K): { t: Task; name: string; use: Extract<KeepUse, { is: K }> }[] {
  return [...TASK_BY_ID.values()].flatMap((t) => {
    const use = goodFor(s, t);
    return use?.is === is ? [{ t, name: keepOf(s, t), use: use as Extract<KeepUse, { is: K }> }] : [];
  });
}
/** How many of a set they have. */
export const ofSet = (s: GameState, set: string): number => theirs(s, 'set').filter((x) => x.use.set === set).length;
/** What can be brought out before this person or this thing now ("<place>.<its id>"). */
export const forHere = (s: GameState, what: string): { t: Task; name: string; says: string }[] =>
  [...theirs(s, 'show').filter((x) => x.use.to === what), ...theirs(s, 'opens').filter((x) => x.use.at === what)].filter((x) => !isUsed(s, x.t.id)).map((x) => ({ t: x.t, name: x.name, says: x.use.says }));
