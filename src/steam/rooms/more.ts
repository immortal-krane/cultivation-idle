// DRAFTS: the definitions that the things in ordinary houses lead to (works/types.ts), with `place: ''`: what is kept of them is kept
// town by town. NOTHING OF THE GAME MAY IMPORT THIS FILE. A kind of house the owner has said yes to brings those it uses with it.
import { emptyDefs } from '../works/defs';
import { DEF_LISTS, type Defs } from '../works/types';
import { DEFS as LEARNING } from './drafts/learning';
import { DEFS as TRADES } from './drafts/trades';
import { addedDefs } from './waiting';

export const ROOM_DEFS: Defs = emptyDefs();
for (const from of [TRADES, LEARNING, addedDefs()]) for (const k of DEF_LISTS) (ROOM_DEFS[k] as unknown[]).push(...(from[k] ?? []));
