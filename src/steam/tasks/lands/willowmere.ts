// What is done at the new places of Willowmere beyond the first drafts (../drafts.ts, which count as this land's own). Drafts,
// until the owner has read them (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Who and what stands there is spots/lands/willowmere.ts.
import type { Task } from '../types';

const W = 'willowmere';

export const WILLOWMERE_TASKS: Task[] = [
  // ---- The Two Lantern Crossing
  {
    // Whoever has done this knows the second tune for the flute (../../tunes.ts, "crossing"): the same five notes.
    id: `${W}:twoLanternCrossing.song`, title: 'The line that is missing', land: W, when: { done: [`${W}:whistlingCanes.sound`] },
    asks: ['“I shall cross when it is finished,” says the singer. She has been at the crossing for eleven days. The ferryman has begun to hum it, and is not pleased about that.'],
    parts: [
      { is: 'marks', says: 'Stand by her and hear it through.', marks: [{ id: 'heard', after: 20, says: 'It goes out over the water, up, and up, and stops like a foot over a missing stair. “There,” she says. “I had that line from a woman with baskets.”' }], spoilt: { left: 'She breaks off. “It is short,” she says, “but it is not that short.” Begin again.' } },
      { is: 'marks', nextDay: true, says: 'Find the line in the bamboo wood, where the baskets come over the wall.', inOrder: true, marks: [
        { id: 'wall', says: 'A basket comes over the wall, and nearly has you. Somebody on the other side is singing while she throws.' },
        { id: 'listen', after: 15, says: '“That old thing?” says a voice behind the wall. “It is what we sing for the last one of the day. Is there more of it?”' },
      ] },
      { is: 'solve', nextDay: true, says: 'Bring it back to her. The line starts in the middle, climbs by halves to the top, and comes down the way it went.', right: ['middle', 'halfHigh', 'high', 'halfHigh', 'middle'], wrong: 'She listens with her head on one side. “No,” she says, “that one is somebody else’s.” Begin the line again.', turns: [
        { id: 'low', label: 'Low' }, { id: 'halfLow', label: 'Half low' }, { id: 'middle', label: 'Middle' }, { id: 'halfHigh', label: 'Half high' }, { id: 'high', label: 'High' },
      ] },
    ],
    end: 'She sings it from the beginning, and this time it lands. Then she picks up her bundle and looks at the boat for a while. “Now I shall have to go to the wedding,” she says.',
  },
];
