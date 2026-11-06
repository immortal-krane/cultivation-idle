/**
 * Outer disciples by band, and the lower realms beyond your own (systems/lowerRealms.ts). `worth` is
 * what one counts for at the gate and on the march; `rises` the share of a band that moves up in a day
 * of the world, so that a sect left a real day has a few seasoned hands and, in time, some elite.
 */
export const OUTER_BANDS: { name: string; worth: number; rises: number }[] = [
  { name: 'Outer disciples', worth: 1, rises: 0.003 },
  { name: 'Seasoned', worth: 4, rises: 0.001 },
  { name: 'Elite', worth: 15, rises: 0 },
];

/** How many the sect can keep: by its Disciple Hall and its grounds. */
export function outerCap(discipleHall: number, grounds: number): number {
  return discipleHall * 40 + grounds * 40;
}

/** There are supposed to be three thousand of them, and now there are. */
export const LOWER_REALMS_TOTAL = 3000;
