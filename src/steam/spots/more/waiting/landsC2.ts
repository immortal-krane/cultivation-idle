// The Blackwind Marsh, the second of two: the price the Quiet Loom House names itself, and a member’s round in the Outer Quarter
// (docs/world-plan/finish/WORDS-lands-c-2.md). Everything here hangs on people and marks that stand already, so none of it needs a new layout.
import type { Waiting } from './lay';

const LOOM = 'blackwindMarsh:quietLoomHouse', PILES = 'blackwindMarsh:moonPiles';
const at = (id: string, says?: string) => ({ id, ...(says ? { says } : {}) });

export const WAITING: Waiting[] = [
  // ---- E252.1b. The house names its own price, in silk. What the engine asks in stones is then only the hands’ share
  { id: 'priceInSilk', more: [{
    id: LOOM,
    people: { baosi: { works: [{ is: 'order', maker: `${LOOM}.ownPrice`, label: 'Pay the house’s own price, in silk', when: [{ standing: 2 }] }] } },
    makers: [{
      id: `${LOOM}.ownPrice`, place: LOOM, who: 'baosi', name: 'The house’s own price',
      says: 'Yin Baosi takes you out through the gate to say it. “Here the price is in silk,” she says. “Bring more of it than the work takes. What is over stays in the house. The stones are for the hands, and hands are cheap this side of the gate.”',
      makes: [
        { what: 'spirit_thread', n: 6, uses: [['spider_silk', 3]], hours: 2 },
        { what: 'hemp_robe', n: 2, uses: [['spider_silk', 1]], hours: 4 },
        { what: 'cloud_silk_sheet', n: 6, uses: [['spider_silk', 2]], hours: 6 },
        { what: 'woven_silk', n: 1, uses: [['spider_silk', 6]], hours: 20, bond: 2 },
      ],
      done: 'It lies folded on the bench. Beside it lies a short end of your own silk, tied in a knot. That is the receipt.',
    }],
  }] },
  // ---- E258.1c. Something a member does for the quarter, on any day. It pays what a day’s work pays at the place, and no more
  { id: 'theGoodColumn', more: [{
    id: PILES,
    people: { zhang: { offers: [`${PILES}.column`] } },
    tasks: [{
      id: `${PILES}.column`, title: 'The good column', land: 'blackwindMarsh', sub: 'Clerk Qian Zhang', again: true, pay: { stones: 6 }, when: { sect: 'bloodMoon', hours: [6, 22] },
      asks: ['“You are of the Palace,” says Clerk Qian Zhang, “and so you can carry for it. The washhouse wants water from the Crimson Pool. Nobody is racing you. I write it down in the good column.” He turns the book so that you can see. “It is my own column. The great hall does not read it. The cook does.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'yoke', marks: [
          at('poolTap', 'Four buckets, filled to the line that somebody has scratched inside.'),
          at('redWalk'),
          at('dyeRow', 'The laundress looks into each bucket, and then nods at the copper.'),
        ], spoilt: { spilt: 'Half of it is on the boards, and the boards did not need it. Go back to the tap.' } },
      ],
      end: 'Clerk Qian Zhang writes one line in the good column, and blows on it. “That is a day’s soap paid for,” he says. “Not yours. Somebody’s.”',
      later: {
        asks: ['“Water,” says Clerk Qian Zhang, without looking up. The yoke is leaning by the door, and the pen is wet already.'],
        ends: ['He writes it down. The good column is longer than the other one today, and he measures it with his thumb.', '“Carried,” he says, and writes it, and underlines it, which he does not do for soap.', 'He writes it down, and then adds up the soap. Once.'],
      },
    }],
  }] },
];
