// The five tunes for a flute of one's own, as they are written (the owner said yes to them on 25 December 2026): nothing of the game may import this
// file (spots/list.ts says how they ship: each with the place that answers it, and the flute with the Whistling Canes).
// From docs/world-plan/TWO-LANDS-PLAN.md, 12: the canes, the crossing, Rain Cup Spring, the drover and the Heron.
import type { Tune } from './tunes.types';

const W = 'willowmere';
/** The activity that leaves a flute in their hands. */
export const FLUTE = `${W}:whistlingCanes.flute`;

export const TUNES: Tune[] = [
  {
    id: 'canes', name: 'The Way In', notes: ['low', 'high', 'high', 'middle', 'low'], place: `${W}:whistlingCanes`, learned: [{ did: FLUTE }],
    hint: 'One is in the bamboo wood, and you have to walk it before you can play it.',
    answers: 'The whole wood plays it back, a little late, and from further in than you thought it went. Somebody inside puts a kettle on.',
    again: 'The wood plays it back. It has stopped correcting you.',
  },
  {
    id: 'crossing', name: 'The Song With a Line Missing', notes: ['middle', 'halfHigh', 'high', 'halfHigh', 'middle'], place: `${W}:twoLanternCrossing`, learned: [{ did: `${W}:twoLanternCrossing.song` }],
    hint: 'One is stuck at a ferry, with whoever is singing it.',
    answers: 'On the far bank somebody sings the line that you left out. The rope hums under it. The ferryman says that he heard nothing, and that it was flat.',
    again: 'The line comes back over the water. You no longer hurry to meet it.',
  },
  {
    id: 'pool', name: 'What the Rain Said', notes: ['high', 'halfLow', 'high', 'halfLow', 'low'], place: `${W}:rainCupSpring`, learned: [{ did: `${W}:rainCupSpring.outlet` }],
    hint: 'One is at the bottom of a pool that has something in its throat.',
    answers: 'Rings open on the pool, one for each note, with no rain to make them. The cup knocks once against the stone.',
    again: 'Five rings, one inside the other. The last one always takes its time.',
  },
  {
    id: 'geese', name: 'Sixty Geese', notes: ['halfHigh', 'halfHigh', 'low', 'halfHigh', 'high'], place: `${W}:gooseDroverAtNight`, learned: [{ did: `${W}:gooseDroverAtNight.walk` }],
    hint: 'One is whistled on a meadow road, on clear nights, to geese.',
    answers: 'There is nobody on the road. Something goes past your knees all the same, in a hurry and a good temper, for about as long as sixty geese would take.',
    again: 'The grass lies down in a line towards Goosewater, and gets up again.',
  },
  {
    id: 'heron', name: 'Nearly the End', notes: ['halfLow', 'middle', 'halfLow', 'middle', 'halfHigh'], place: `${W}:tipsyHeron`, learned: [{ did: `${W}:tipsyHeron.bed` }],
    hint: 'One is hummed at an inn, late, between two stories.',
    answers: 'The talk stops at every table. “That is how it goes on,” says the storyteller, who was asleep. Then he cannot remember what.',
    again: 'The brewer’s daughters come in on the last note, one after the other. They have been practising.',
  },
];
