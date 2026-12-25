// A land with very much to do opens it in parts, so that the first hour there is no list (owner, 25 December 2026). Each place has
// something from the first visit on. The rest is offered once so many different things have been done anywhere in the land. What
// was begun or done before is always offered.
import type { GameState } from '../../engine/state';
import { stepOf } from '../../engine/systems/known';
import { TASKS, TASK_BY_ID } from './list';
import { isDone } from './run';

/** After so many things done in the land, these as well. */
export const PARTS: Record<string, { after: number; tasks: string[] }[]> = {
  willowmere: [
    { after: 3, tasks: [
      'townReedLanding.windows', 'townPaddyford.pots', 'townMillrace.race', 'townGoosewater.evening', 'shrineOfTheJoiningWaters.bell', 'heronwatch.boat',
      'shrineOfTheWhisker.beacon', 'ninePaddleLanding.papers', 'hoofmarshStud.morning', 'tipsyHeron.wine', 'gooseBlueClayPits.cart', 'rainCupSpring.outlet',
    ] },
    { after: 7, tasks: [
      'townPaddyford.ford', 'townGoosewater.goslings', 'shrineOfTheWhisker.rain', 'ninePaddleLanding.ropewalk', 'whistlingCanes.grove', 'camphorThatRemembers.wood',
      'camphorThatRemembers.painter', 'hoofmarshStud.rider', 'tipsyHeron.year', 'shrineOfTheJoiningWaters.claim', 'heronwatch.hull',
    ] },
    { after: 12, tasks: [
      'shrineOfTheJoiningWaters.copy', 'shrineOfTheJoiningWaters.whose', 'shrineOfTheWhisker.still', 'roofsBelow.sutra', 'heronwatch.dress',
      'ninePaddleLanding.stack', 'hoofmarshStud.gallop', 'hoofmarshStud.birth', 'townGoosewater.feathers',
    ] },
  ],
};
const AFTER = new Map<string, number>(Object.entries(PARTS).flatMap(([land, parts]) => parts.flatMap((p) => p.tasks.map((t) => [`${land}:${t}`, p.after] as const))));

export const doneIn = (s: GameState, land: string): number => TASKS.filter((t) => t.land === land && isDone(s, t)).length;

/** Whether this land has come to it. */
export function comeTo(s: GameState, id: string): boolean {
  const after = AFTER.get(id), t = TASK_BY_ID.get(id);
  return !after || !t || stepOf(s, id) > 0 || s.known.doing?.id === id || doneIn(s, t.land) >= after;
}
