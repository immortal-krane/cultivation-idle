// What the button to a town's page says. In a file of its own that loads nothing: doors.ts, doorRoom.ts and doorSpot.ts load each other, and
// whoever copied this list while it still stood in doors.ts got it empty in the packed engine, and buttons without a word.
import type { Keeps } from './doors';

export const LINES: Record<Keeps, string> = {
  market: 'Trade with them', teahouse: 'Sit down for tea', restaurant: 'Ask what the kitchen has', board: 'Ask what the town wants done', auction: 'Ask what goes under the hammer',
  union: 'Ask about the craft unions', merchant: 'Ask what the caravans brought', feast: 'Ask about the festivals',
};
