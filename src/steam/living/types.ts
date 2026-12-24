// What makes the new places live from one day to the next (docs/world-plan/night/LIVING.md): the days on which something is on at
// one of them, and what people say about the others. All of it is data. What is done with it is living/run.ts, the card of a
// place on the map is doorPlace.ts, and the words are drafts (drafts/) until the owner has read them: the engine knows shipped.ts.
import type { FestivalId } from '../../data/festivals';
import type { SeasonId } from '../../data/types';
import type { SpotPerson, SpotThing } from '../spots/types';
import type { Hours, Task } from '../tasks/types';

/**
 * The days it is on, and it always comes round again. A festival is the game's own, by the date on the player's wall, and lasts as
 * long as that does. The others go by the days of the walk, as `every` of a task does.
 */
export type On = { festival: FestivalId } | { every: number; day: number; season?: SeasonId };

/** One day at a place that exists: who stands there then, what they say, what is put out, and now and then one small thing to do. */
export interface LivingEvent {
  /** One short word, for ever. */
  id: string;
  /** The place, by its id in shared/world. */
  place: string;
  /** What the day is called there. */
  name: string;
  on: On;
  /** Those who come for it. `by`: whom or what of the place they stand beside, for the layout. */
  people?: (SpotPerson & { by: string })[];
  /** What somebody who is always there says while it is on. */
  says?: { who: string; says: string; hours?: Hours }[];
  /** What is put out: a model of the kit, beside whom or what. */
  put?: { id: string; model: string; by: string }[];
  /** What can be pressed that day only. */
  things?: (Omit<SpotThing, 'hidden'> & { by: string })[];
  /** Done that day only, and offered by those above. Every one can be done again, or waits for the next time. */
  tasks?: Task[];
}

/** What is said of a place, a road away or nearer. One for each place, and every one is true. */
export interface Rumour {
  /** The place it is about. */
  of: string;
  /** What the place is called. Never told while it is only guessed at. */
  name: string;
  /** For a place that nobody has the name of: what they call it instead. It is a guess on the map, not hearsay. */
  as?: string;
  /** The realm the place wants: nobody sends a beginner there. */
  realm: number;
  says: string;
}
