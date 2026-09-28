/**
 * Every colour the game uses to mean something.
 *
 * Before this file there were eight separate ladders, each one having invented its own hues:
 * manual grades ran grey → gold → azure → violet → orange → pink-red, pill quality ran grey →
 * cream → azure → gold, gear quality ran cream → jade → azure → gold, affinity ran grey → pale
 * jade → jade → violet → pink, and so on. Around thirty hand-picked hexadecimals, none of them
 * agreeing with any other, and the result was that a single card could show four colours standing
 * for four unrelated things. People noticed. "Too many different colours" was the note.
 *
 * So there are two ramps and nothing else.
 *
 * RANK is an ordered ladder, worse to better, and it is the same ladder everywhere: a Heaven-grade
 * manual, a flawless pill and a devoted companion are all the same colour, because in every case
 * the colour is saying "this is near the top of its scale" and nothing more. Six rungs, because
 * the longest ladder in the game (manual grades) has six.
 *
 * VALENCE is a diverging scale for things that can be bad as well as good — a rival's regard, the
 * day's fortune. Its ends are the crimson and jade the UI already uses for danger and success, so
 * a hostile rival is the same red as a failed breakthrough.
 *
 * Every value here is one the interface already used somewhere. Nothing new was introduced; about
 * twenty-five were taken away. All of them are checked against every surface by
 * `npm run contrast`, and `palette.test.ts` fails if a new raw hex appears in a data file.
 */

/**
 * Worse to better. Index into it with `rank(step, steps)` rather than by hand, so a four-rung
 * ladder spreads across the ramp instead of crowding into its first four colours.
 */
export const RANK = [
  '#9aa39f', // 0 — plain. The same grey as secondary text: this is the absence of distinction.
  '#8fd3b8', // 1 — faintly better than plain.
  '#4fbf9f', // 2 — jade. The UI's "this is good" colour.
  '#5aa9e6', // 3 — azure.
  '#d8b44a', // 4 — gold.
  '#b58cff', // 5 — violet. Reserved for the top of a ladder; nothing else in the UI is violet.
] as const;

/**
 * The colour for step `i` of a ladder with `steps` rungs, spread across the whole ramp.
 *
 * A four-rung ladder gets grey, jade, azure, gold — not grey, pale jade, jade, azure, which is
 * three greens and reads as one colour at a glance.
 */
export function rank(i: number, steps: number): string {
  if (steps <= 1) return RANK[0];
  const at = Math.round((i / (steps - 1)) * (RANK.length - 1));
  return RANK[Math.max(0, Math.min(RANK.length - 1, at))];
}

/** Bad to good. Used where a value can go either way from neutral. */
export const VALENCE = {
  hostile: '#e77a75',
  poor: '#e0a03a',
  neutral: '#9aa39f',
  fair: '#8fd3b8',
  good: '#4fbf9f',
} as const;

/**
 * The five elements, plus the three the cultivation world added.
 *
 * This is the one place a hue carries meaning that a rank cannot: fire is not better than water,
 * it is different from water, and the player has to tell them apart at a glance across the roots,
 * techniques and monster pages. So these stay eight colours — but they are drawn from the ramp
 * wherever a ramp colour will do, so they sit in the same family as everything else rather than
 * looking like a separate paint box.
 */
export const ELEMENT_COLOR = {
  metal: '#cfd8d4',
  wood: '#8fd3b8',
  water: '#5aa9e6',
  fire: '#e77a75',
  earth: '#d8b44a',
  lightning: '#b58cff',
  ice: '#9fe3f5',
  wind: '#4fbf9f',
} as const;
