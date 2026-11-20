/**
 * Numbers in words the player reads (roadmap stage 40, Aaru and flawzz: "270000000000 is kinda hard
 * to read"). The suffixes are shared with the interface's `fmt` (ui/format.ts), so a Chronicle line
 * and the page beside it say the same number the same way.
 *
 * Quintillion is 'Qn' rather than the usual 'Qi': in this game Qi is a resource with a bar at the
 * top of the screen. The realms past Dao Ancestor climb another twenty-odd powers of ten, so the list
 * runs on through the decillions to a vigintillion.
 */
export const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qn', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'];

/** "the Frost Wyrm Sinew", but "The Last Abbot's Blood" alone: a name that already begins with The keeps it. */
export function theName(name: string): string {
  return /^the /i.test(name) ? name : `the ${name}`;
}

/** A short form from a thousand up: 270.0B. */
export function shortNumber(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs < 1000) return abs < 10 && n % 1 !== 0 ? n.toFixed(digits) : Math.floor(n).toLocaleString();
  const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(abs) / 3));
  return `${(n / Math.pow(1000, tier)).toFixed(digits)}${SUFFIXES[tier]}`;
}

/** An amount in a sentence: every digit, grouped, below a million (12,500), the short form above (270.0B). */
export function amount(n: number): string {
  if (!Number.isFinite(n)) return '∞';
  return Math.abs(n) < 1e6 ? Math.round(n).toLocaleString() : shortNumber(n);
}
