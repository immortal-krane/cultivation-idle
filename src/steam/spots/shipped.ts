// The places whose words the owner has read, and what is done at them: this is all the game's engine knows of the new places.
// Written by `node scripts/ship-spots.mjs` from the drafts (lands/, tasks/lands/) and the list APPROVED in list.ts. Do not edit it.
import type { Task } from '../tasks/types';
import type { Tune } from '../tunes.types';
import type { Spot } from './types';

export const SHIPPED_SPOTS: Spot[] = [];
export const SHIPPED_TASKS: Task[] = [];
export const SHIPPED_TUNES: Tune[] = [];
/** The activity that leaves a flute of one's own, or empty while its place has not shipped. */
export const SHIPPED_FLUTE = '';
