// A place that is nowhere in the world, for the tests of what is done with places: one of everything a place may have.
// No draft and no word of the game: the game's own files do not import it.
import type { Task } from '../tasks/types';
import type { Spot } from './types';

export const YARD_ID = 'redDust:inventedYard';
const id = (x: string): string => `${YARD_ID}.${x}`;

export const YARD_TASKS: Task[] = [
  {
    id: id('rope'), title: 'Carry the rope round', land: 'redDust', sub: 'The invented yard', pay: { stones: 5 }, again: true, when: { hours: [6, 18] },
    asks: ['The rope goes round all four posts.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'rope', marks: [{ id: 'one' }, { id: 'two', says: 'The second post leans.' }, { id: 'three', after: 5 }], spoilt: { down: 'You put it down.' } }],
    end: 'The rope is round.',
  },
  {
    id: id('vote'), title: 'Who keeps the goat', land: 'redDust', keep: { his: 'a goat’s bell', hers: 'a goat’s rope' }, gives: { insight: 'beastTaming', karma: 1 }, when: { done: [id('rope')] },
    asks: ['Both of them say it is theirs.'],
    parts: [
      { is: 'give', says: 'First the goat wants feeding.', gives: [[{ itemId: 'spirit_grass', qty: 2 }], [{ itemId: 'spirit_rice', qty: 1 }]] },
      { is: 'choose', nextDay: true, says: 'They look at you.', options: [{ id: 'his', label: 'It is his', says: 'She laughs.' }, { id: 'hers', label: 'It is hers', says: 'He laughs.' }] },
    ],
    end: 'The goat eats the rope.',
  },
  {
    id: id('jar'), title: 'Which jar is oil', land: 'redDust', again: true,
    asks: ['Three jars, and one is oil.'],
    parts: [
      { is: 'guess', says: 'Look at them.', tries: 2, wrong: 'That is vinegar.', among: [{ id: 'left', label: 'The left one', tell: 'Flies sit on the left one.' }, { id: 'mid', label: 'The middle one', tell: 'The middle one is dusty.' }, { id: 'right', label: 'The right one', tell: 'The right one stands alone.' }] },
      { is: 'solve', says: 'Now open it: down, then round.', turns: [{ id: 'down', label: 'Down' }, { id: 'round', label: 'Round' }], right: ['down', 'round'], wrong: 'It stays shut.' },
    ],
    end: 'It is oil.',
  },
];

export const YARD: Spot = {
  id: YARD_ID,
  standing: [[{ met: 'keeper', days: 2 }], [{ did: id('rope') }], [{ read: 'stone' }, { did: id('vote') }], [{ met: 'keeper', days: 4 }]],
  people: [
    {
      id: 'keeper', name: 'Old Invented Wen', who: 'Keeps the yard.', look: 'oldMan', serves: ['market', 'teahouse', 'trade'], goods: ['steamed_spirit_rice'], offers: [id('rope')],
      lines: [
        { says: 'Mind the rope.' },
        { says: 'You again.', when: [{ met: 'keeper', days: 1 }] },
        { says: 'It is late.', hours: [20, 5] },
        { says: 'The goat likes you.', when: [{ chose: id('vote'), as: 'his' }] },
      ],
      asks: [{ id: 'rope', ask: 'Ask about the rope', says: 'It is older than I am.' }, { id: 'well', ask: 'Ask about the well', says: 'There is something in it.', when: [{ standing: 1 }] }],
    },
    { id: 'goatherd', name: 'The goatherd', who: 'Has a goat, or has not.', look: 'farmer', hours: [6, 18], offers: [id('vote')], lines: [{ says: '“Mine,” she says.' }, { says: 'Yours, then.', when: [{ did: id('vote') }] }] },
    { id: 'singer', name: 'A singer', who: 'Passes through.', look: 'townswoman', comes: { oneIn: 3 }, lines: [{ says: 'One more song.' }, { says: 'I know your face.', when: [{ met: 'singer', days: 1 }] }] },
    { id: 'drummer', name: 'Her drummer', who: 'Passes through with her.', look: 'townsman', comes: { oneIn: 3, with: 'singer' }, lines: [{ says: 'She is late.' }, { says: 'Still late.', when: [{ met: 'drummer', days: 1 }] }] },
  ],
  things: [
    { id: 'stone', name: 'The marked stone', use: 'Read the stone', text: [{ says: ['Here stood a yard.', 'It still does.'] }] },
    { id: 'jars', name: 'Three jars', use: 'Look at the jars', text: [{ says: ['Three jars.'] }], offers: [id('jar')], serves: ['ferry', 'bed'] },
    { id: 'hatch', name: 'The hatch', use: 'Lift the hatch', text: [{ says: ['A dry well.'] }], hidden: { until: [{ read: 'stone' }], hint: 'Something is hollow here.' }, seat: 'It is quiet at the edge of the well.' },
    { id: 'door', name: 'The small door', use: 'Knock', text: [{ says: ['Nobody.'] }], hidden: { until: [{ sense: 100000 }] } },
  ],
  changed: [{ id: 'goatPen', when: [{ chose: id('vote'), as: 'his' }] }, { id: 'ropeUp', when: [{ did: id('rope') }] }],
};
