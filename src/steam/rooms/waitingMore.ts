// More drafts for the ordinary houses, laid into ADDED of waiting.ts and behind the same gate (finish/WORDS-houses-2.md). NOTHING OF
// THE GAME MAY IMPORT THIS FILE.
import type { RoomAct } from './types';
import type { Added } from './waiting';

const CART: RoomAct = { is: 'cart', label: 'Trade with the travelling merchant' };
// Only where the client's cave has a second hollow: caverns.py, hermit, spring and den, and lairs.py, the ice den.
const look = (uses: string[], label: string, text: string): RoomAct => ({ is: 'look', uses, label, text });

export const MORE: Added[] = [
  { id: 'merchantAtTable', at: [['inn', 'table', CART], ['teahouse', 'tea', CART]] },
  { id: 'rareOre', at: [['cavern', 'ore', { is: 'dug', uses: ['mine'], label: 'Think where the rare ore lies' }]] },
  { id: 'denBeasts', at: [['cavern', 'lair', { is: 'roams', uses: ['den'], label: 'Work out where the beasts are now' }]] },
  { id: 'sideChambers', at: [
    ['cavern', 'mat', look(['hermit'], 'Look for the side cell', 'This is not all of it. A short narrow way leads off the round cell to a smaller one. There are scrolls laid in a niche there, and a chest. Go and see.')],
    ['cavern', 'mat', look(['spring'], 'Look across the water', 'This is not all of it. Stones cross the pool to a hollow in the far wall, where the dew lotus grows. Go and see.')],
    ['cavern', 'lair', look(['den'], 'Look for the side hollow', 'This is not all of it. A low way goes off to one side and ends in a smaller hollow. It is easy to walk past. Go and see.')],
  ] },
];
