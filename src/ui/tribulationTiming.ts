/**
 * How fast the tribulation scene plays (TribulationScene.tsx).
 *
 * A tribulation is 5 bolts at Core Formation and 83 at Dao Ancestor. At a steady pace the first is
 * over before it lands and the last takes a minute and a half; so the first few bolts fall slowly
 * enough to watch, and a long storm speeds up to fit in about fifteen seconds. Skip is always there.
 */
export const GATHER_MS = 1800;
export const DEMON_MS = 2800;
/** However many bolts there are, the storm itself takes about this long. */
export const STORM_MS = 15_000;
export const SLOWEST_BOLT_MS = 1100;
export const FASTEST_BOLT_MS = 260;

export function boltInterval(bolts: number): number {
  return Math.round(Math.min(SLOWEST_BOLT_MS, Math.max(FASTEST_BOLT_MS, STORM_MS / Math.max(1, bolts))));
}

/**
 * The sky flashes white with a bolt only if the last flash was at least this long ago. A
 * whole-screen flash more than three times a second can bring on a seizure (WCAG 2.3.1), and a
 * long storm drops bolts four times a second; so it flashes at most twice a second however fast
 * they fall, and the bolts in between are thin lines only.
 */
export const MIN_FLASH_GAP_MS = 500;

export function mayFlash(now: number, lastFlash: number): boolean {
  return now - lastFlash >= MIN_FLASH_GAP_MS;
}
