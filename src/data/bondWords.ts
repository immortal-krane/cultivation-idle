// One calm line per band of how close you are to someone, shown on their card (Dao Companion page).
// {c:they}, {c:their} and the rest are filled for the person it is about (data/pronouns.ts).
import { fillPronouns, type Gender } from './pronouns';

/** From `from` percent of a full bond upward; the last band wins when the heart is won wholly. */
export const BOND_WORDS: { from: number; text: string }[] = [
  { from: 0, text: '{c:They} kept an eye on you the way one watches weather on a far ridge: curious, and in no hurry.' },
  { from: 20, text: '{c:They} nodded when you passed, and sometimes slowed {c:their} step to let you catch up.' },
  { from: 40, text: 'Tea is poured for two when you sit with {c:them}, and the silences have stopped needing to be filled.' },
  { from: 60, text: '{c:They} spoke of the road ahead as ours, and {c:their} guard lowered when you drew near.' },
  { from: 80, text: 'Your qi settles beside {c:theirs} like two streams finding one bed, and neither of you remarks on it.' },
  { from: 100, text: 'There is nothing left to prove between you; {c:they} would trust you as {c:they} would the mountain beneath {c:them}.' },
];
export const BOND_WORDS_WON = 'Heart won wholly: {c:they} would walk through heaven’s lightning beside you and call it a quiet evening.';

/** The line for a bond of `pct` percent (0-100), or the last line once the heart is won wholly. */
export function bondWord(pct: number, won: boolean, gender: Gender | null | undefined): string {
  const band = [...BOND_WORDS].reverse().find((b) => pct >= b.from) ?? BOND_WORDS[0];
  return fillPronouns(won ? BOND_WORDS_WON : band.text, 'c', gender);
}
