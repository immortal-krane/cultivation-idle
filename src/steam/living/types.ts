// What makes the new places live from one day to the next (docs/world-plan/night/LIVING.md): the days on which something is on at
// one of them, and what people say about the others. All of it is data. What is done with it is living/run.ts, the card of a
// place on the map is doorPlace.ts, and the words are drafts (drafts/) until the owner has read them: the engine knows shipped.ts.
import type { FestivalId } from '../../data/festivals';
import type { SeasonId } from '../../data/types';
import type { Ask, SpotPerson, SpotThing } from '../spots/types';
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
  /** What can be pressed that day only, and with `after`, only by whoever has done that much. */
  things?: (Omit<SpotThing, 'hidden'> & { by: string; after?: Ask[] })[];
  /** Done that day only, and offered by those above. Every one can be done again, or waits for the next time. */
  tasks?: Task[];
  /** What those who are always there can be asked that day only. */
  asks?: { who: string; id: string; ask: string; says: string; when?: Ask[] }[];
  /** What the day leaves behind for good, by what was done on it: an object that stays when the flags are gone. */
  leaves?: { id: string; model: string; by: string; when: Ask[] }[];
}
/** What was written for a day afterwards (drafts/days.ts), laid beside what was there: nothing of it is replaced. */
export type MoreDay = Partial<Omit<LivingEvent, 'id' | 'place' | 'name' | 'on'>>;

/**
 * What has to hold at the moment something is told, so that it is true then. `in`: from so many days on to so many, 0 is today.
 * The weather is that of the early afternoon in the land of the place that is spoken of.
 */
export type Now =
  | { sky: string[]; in: [from: number, to: number]; violent?: true }
  | { turns: SeasonId; in: [from: number, to: number] } // that season begins
  | { season: SeasonId }
  | { day: string; in: [from: number, to: number] }     // a day of this list, by its id
  | { opens: string; in: [from: number, to: number] }   // an activity that waits for its own day of so many, by its whole id
  | { stands: string }                                  // the moving thing of this place stands at one of its stops (living/roam.ts)
  | { did: string } | { undone: string }                // an activity finished, or not yet
  | { chose: string; as: string }
  | { stood: string } | { unseen: string }              // whether they have been to a place
  | { unknown: string }                                 // a topic they do not know yet (data/steamWorks.ts, TopicDef)
  | { realm: number };

/**
 * What is said of a place, a road away or nearer, and every one is true. There is one for each place, which is how its name is
 * told. The others have an `id`: they are true only now and then, and are told only then.
 *
 * Words in square brackets are put in as they are that day, and are written so that they can be read as they stand:
 * "[in two days]", or "[today]", when the first thing of `when` with days comes, "[for two more days]" how long the moving thing stays, a whole
 * sentence where it stands, in its own words ("[It is by the lock.]"), and "[not the red one]" one of the answers to `helps` that is wrong today.
 */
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
  /** One short word, one of a kind in its land, for ever: it goes into the save. */
  id?: string;
  when?: Now[];
  /** Whoever has heard it can ask this of somebody at the place from then on. */
  opens?: { who: string; ask: string; says: string };
  /** The activity it is of help with, by its whole id. */
  helps?: string;
}
