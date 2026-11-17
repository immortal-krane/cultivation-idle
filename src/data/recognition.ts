/**
 * The world treats you as your realm deserves (roadmap stage 46, release 2).
 *
 * How mortals and lesser cultivators address you, by your realm, and how a region well below you
 * receives you: the guards bow, nothing on its roads dares an ambush, and its market keeps a
 * courtesy price. Small on purpose: being known never does the climbing for you.
 */

/** How the world addresses you, from this realm up. */
export const STANDINGS: { from: number; address: string; line: string }[] = [
  { from: 0, address: 'young friend', line: 'Nobody looks twice at you yet.' },
  { from: 2, address: 'senior', line: 'Mortals step aside for you, and outer disciples bow.' },
  { from: 4, address: 'elder', line: 'Sect masters rise when you enter, and towns send their headman to meet you.' },
  { from: 6, address: 'venerable elder', line: 'Your name is spoken carefully, and only when you are not in the room.' },
  { from: 9, address: 'immortal', line: 'To the mortal world you are a story told to children, and you are standing in it.' },
  { from: 17, address: 'ancestor', line: 'Sects that have never met you burn incense to you.' },
];

/** How a region receives you, by how many realms you stand above what its roads ask. */
export const REGARDS: { gap: number; word: string; discountPct: number; greeting: string }[] = [
  { gap: 3, word: 'Respected', discountPct: 10, greeting: 'The gate guards bow as you pass, and word that a {address} has come runs ahead of you.' },
  { gap: 5, word: 'Revered', discountPct: 15, greeting: 'The whole street goes quiet and kneels. Someone has already lit incense for the {address}.' },
];
