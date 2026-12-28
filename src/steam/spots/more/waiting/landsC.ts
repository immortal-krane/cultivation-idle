// The Blackwind Marsh, the Ghostlight Fens, Kunlun, the Fallen Battlefield and the Southern Wilds: what the finish list found missing
// (docs/world-plan/finish/WORDS.md). Everything here hangs on people and things that stand already, so none of it needs a new layout.
import type { Waiting } from './lay';

export const WAITING: Waiting[] = [
  // ---- E343.o1. One's own beasts are seen to by Bo Lin as well
  { id: 'ownBeastInThePens', more: [{
    id: 'southernWilds:hallOfSharedBreath',
    people: { bo: {
      works: [{ is: 'own', page: 'beast' }],
      asks: [{ id: 'mine', when: [{ did: 'southernWilds:hallOfSharedBreath.chosen' }], ask: 'Ask whether she would look at one of yours', says: '“One of yours, or one that you are with?” says Bo Lin. She has already sat down in the hay, to be the right height. “Bring it in. I shall look at its feet, and it can look at mine.”' }],
    } },
  }] },
];
