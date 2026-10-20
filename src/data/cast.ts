/**
 * The people you meet, as people (the cast pass, 2026-10-19; the owner's choices: a page for each
 * person, and their breakthroughs told). A player asked for people who keep pace, who break through
 * on their own, and "a few geniuses above their realm".
 *
 * A genius fights as if this far (in realms) past where they stand, so near the top of a realm they
 * can meet the next one; where they stand on the road everyone walks does not change
 * (systems/rivals.ts, npcProgress). About three times the power of an ordinary cultivator as far along.
 */
export const GENIUS_EDGE = 0.4;

/** The few who fight above their realm: the Azure Prodigy, the Night Lotus and the Crimson Coil. */
export const GENIUSES: readonly string[] = ['linTian', 'heiYao', 'yanHongluan'];

export function geniusEdge(id: string): number {
  return GENIUSES.includes(id) ? GENIUS_EDGE : 0;
}

/** People who keep a beast: the tamers, and the Myriad Beast's own (systems/cast.ts, personBeast). */
export const BEAST_KEEPERS: readonly string[] = ['lanRuoxi', 'baiShou', 'shiTiezhu'];
