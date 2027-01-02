// Two small things of one page each, all their words in this one file: the door of the Blood Moon's great hall, which asks before it
// opens (MA11), and the old testing stone, which knows what root one was born with (G36). The owner has read and answered them all
// (1 January 2027). Nothing is gained, paid or kept by either. lands/sects.ts has them in their places.
import type { Ask, SpotPerson, SpotThing } from './types';

/** Whom the great hall is for: Clerk Mei Men says so at the gate. Its door in the world opens to the same (Unity, Doorway.Barred.cs). */
export const HALL_FOR: Ask[] = [{ sect: 'bloodMoon' }, { sectRank: 1 }];

export const HALL_ASKS: SpotThing['asks'] = [
  { id: 'knock', ask: 'Knock', says: 'There is no handle on this side. At the first knock a little hatch slides open, level with your mouth. “Who is it for?” asks a voice.' },
  { id: 'me', under: 'knock', ask: 'It is for me', says: '“It is always for me,” says the voice. “Just once I should like it to be for somebody else.” The hatch closes.' },
  { id: 'mei', under: 'knock', ask: 'I am looking for Clerk Mei', says: '“He is at the gate. You will have walked past him. He will be so pleased.” The hatch closes.' },
  { id: 'where', under: 'knock', ask: 'Where may I go, then?', says: '“The stage, the duels, two floors of the tower, and the soup. I should begin with the soup.” The hatch closes, but slowly.' },
  { id: 'wait', under: 'knock', ask: 'Say nothing, and wait', says: 'Nobody says anything for some time. “Ah,” says the voice. “One of ours.” And the bolt goes back.', when: HALL_FOR },
];

/** With the second layer: its task at the gate is where the string is tied (more/blackwindMarshSect.ts). */
export const HALL_STRING: NonNullable<SpotThing['asks']> = [
  { id: 'string', under: 'knock', ask: 'Show the red string', says: 'Two fingers come out and feel the knot. “That says you may be here,” says the voice. “It does not say you may be in here.” The fingers pat your wrist, and go in again.', when: [{ did: 'blackwindMarsh:moonGate.pass' }] },
];

/** One button, and what the stone shows goes by the root. */
export const STONE_ASKS: NonNullable<SpotPerson['asks']> = [{
  id: 'stone', ask: 'Hold the old testing stone',
  says: 'It lies between two lamps, no bigger than a plum. “Every head of this sect has held that,” says Uncle Yin. “Three of them lied about it afterwards.”',
  by: [
    { when: [{ root: 'heavenly' }], says: 'One colour, and so much of it that the lamps look dirty. Uncle Yin puts his sleeve over it. “Do not do that near a window,” he says.' },
    { when: [{ root: 'variant', as: 'lightning' }], says: 'It does not light. It ticks, like a pan cooling, and every hair on your arm stands up. “We had one of those,” says Uncle Yin. “We had a roof, too.”' },
    { when: [{ root: 'variant', as: 'ice' }], says: 'It does not light. When you try to put it back, it comes up with your hand. “Breathe on it,” says Uncle Yin. “Not you. I will.”' },
    { when: [{ root: 'variant', as: 'wind' }], says: 'It does not light. Every flame in the hall leans towards you. Uncle Yin waits until they stand straight again. “They do not do that for me,” he says.' },
    { when: [{ root: 'earth' }], says: 'Two colours, side by side, and neither pushes. “Every sect has a bed for you,” says Uncle Yin. “Ask which of them has a stove.”' },
    { when: [{ root: 'human' }], says: 'Three colours, like washing on a line. “The same as mine,” says Uncle Yin. “It is enough. Nobody ever believes that it is enough.”' },
    { when: [{ root: 'mixed' }], says: 'Four colours, all talking at once. “You will be slow,” says Uncle Yin. “So is the lamp oil, and look how far into the night it gets.”' },
    { when: [{ root: 'pseudo' }], says: 'All five, and together they are the brown of water in which brushes were washed. “They will have told you what that means,” says Uncle Yin. He moves one of the lamps a little. “They told him, too. Fourth from the left.”' },
  ],
}];
