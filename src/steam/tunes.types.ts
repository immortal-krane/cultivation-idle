// A tune for one's own flute: five notes, and a place that answers when it is played there (docs/world-plan/TWO-LANDS-PLAN.md, S17).
// The tunes are tunes.ts, which is a draft until the owner has read it; playing them is doorTune.ts.
import type { Ask } from './spots/types';

export type Note = 'low' | 'halfLow' | 'middle' | 'halfHigh' | 'high';

export interface Tune {
  /** One short word, for ever: it goes into the save. */
  id: string;
  name: string;
  notes: [Note, Note, Note, Note, Note];
  /** The place that answers, by its id. The tune ships with that place. */
  place: string;
  /** Where it is learned: known to them once all of this holds, asked of the tune's own place. */
  learned: Ask[];
  /** What is told of a tune they do not know yet: where to listen. */
  hint: string;
  /** What happens at the place the first time, and every time after it. */
  answers: string;
  again: string;
}
