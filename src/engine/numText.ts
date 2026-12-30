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

/** "a Mist Hare", "an Azure Drake", "an 8% chance": a or an by how the name or number is said. A name with its own article keeps it. */
export function an(what: string): string {
  if (/^(the|an?) /i.test(what)) return what;
  // 8, 11, 18 and the eighties begin with a vowel sound; "universe", "unique" and "one" do not.
  const vowel = /^(8|1[18](?!\d))/.test(what) || (/^[aeiou]/i.test(what) && !/^(uni[^nm]|eu|one\b|us[ei])/i.test(what));
  return `${vowel ? 'an' : 'a'} ${what}`;
}

/** The same words at the start of a sentence. */
export function sentence(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "poison", "poison and fear", "poison, fear and burns". */
export function andList(words: string[]): string {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/** A short form from a thousand up: 270.0B. */
export function shortNumber(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs < 1000) return abs < 10 && n % 1 !== 0 ? n.toFixed(digits) : Math.floor(n).toLocaleString();
  // Keep the exponent on the original value once there is no named tier left.
  const tier = Math.floor(Math.log10(abs) / 3);
  if (tier >= SUFFIXES.length) return n.toExponential(digits).replace('e+', 'e');
  return `${(n / Math.pow(1000, tier)).toFixed(digits)}${SUFFIXES[tier]}`;
}

/** An amount in a sentence: every digit, grouped, below a million (12,500), the short form above (270.0B). */
export function amount(n: number): string {
  if (!Number.isFinite(n)) return '∞';
  return Math.abs(n) < 1e6 ? Math.round(n).toLocaleString() : shortNumber(n);
}
