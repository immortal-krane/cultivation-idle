// One of the player's own pages, opened where somebody is there for it: their beasts at a healer's pens, their ring, their home. It is
// the very page they have everywhere (doors.ts, OWN), and gives nothing that it does not give elsewhere. A thing in a room has the same
// (doorRoom.ts). It does not show until they have such a page at all.
import type { PageKey } from '../../data/unlocks';
import { isUnlocked } from '../../engine/systems/tutorial';
import { ownPage, ownPress } from '../doors';
import { came } from '../page';
import type { Handler } from './registry';
import type { OwnPage } from './types';

/** When their own pages open: as the list of them has it (doors.ts, OWN). */
export const OWNS: Record<OwnPage, PageKey> = { bag: 'bank', home: 'abode', beast: 'abode' };
const LABELS: Record<OwnPage, string> = { bag: 'Look into your ring', home: 'Think of your home', beast: 'See to a beast of your own' };

export const own: Handler<'own'> = {
  button: (g, _, w) => (isUnlocked(g.state, OWNS[w.page]) ? { label: LABELS[w.page] } : { label: '', hide: true }),
  press: (g, _, w, inner) => (!isUnlocked(g.state, OWNS[w.page]) ? came({}) : inner === null ? ownPage(g, w.page) : ownPress(g, w.page, inner)),
};
