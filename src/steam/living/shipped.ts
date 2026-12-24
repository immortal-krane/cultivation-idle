// The events and the hearsay whose words the owner has read: this is all the game's engine knows of them.
// Written by `node scripts/ship-spots.mjs` from living/drafts and the lists in spots/list.ts. Do not edit it.
import type { LivingEvent, Rumour } from './types';

export const SHIPPED_EVENTS: LivingEvent[] = [];
export const SHIPPED_RUMOURS: Rumour[] = [];
/** Who tells of other places, beside those who keep an inn, a kitchen, a ferry or a caravan. */
export const SHIPPED_TELLERS: string[] = [];
