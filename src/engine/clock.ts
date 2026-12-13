// The engine's one window on the real clock (docs/VERIFIED-RANKING-PLAN.md, "Order of work" step 1).
//
// Nothing else in src/engine reads Date.now() or new Date() without a time: every system takes the
// time it is given, or asks here. The caller decides what "now" is. The page leaves the default (the
// device clock); a replay, and in time the server that checks a ranked climb, sets its own, so the
// same seed, commands and times give the same state on any machine.
//
// A guard test (src/engine/replay.test.ts) fails if a wall-clock read appears anywhere else.

export type Clock = () => number;

const deviceClock: Clock = () => Date.now();
let source: Clock = deviceClock;

/** Now, in epoch milliseconds, as the caller has set it (the device clock unless told otherwise). */
export function wallClock(): number {
  return source();
}

/** Set the clock the engine reads; null puts the device clock back. */
export function setClock(clock: Clock | null): void {
  source = clock ?? deviceClock;
}

/**
 * A ranked season keeps one calendar for everybody, UTC, on the server and on the page alike. With the
 * page counting local days and the server UTC ones, an evening west of Greenwich offered a gift the
 * server had already counted, and the next check took it back (a season player, 2026-12-12).
 */
let seasonDays = false;
export function setSeasonDays(on: boolean): void {
  seasonDays = on;
}

/** The hour of the day at `now`, in the player's own time, or UTC in a season. */
export function hourAt(now: number): number {
  const d = new Date(now);
  return seasonDays ? d.getUTCHours() : d.getHours();
}

/** The calendar day at `now` as year-month-day, in the player's own time, or UTC in a season. */
export function dayAt(now: number): { year: number; month: number; day: number } {
  const d = new Date(now);
  return seasonDays ? { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() } : { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
}

/** The midnight that ends the day at `now`. */
export function dayEndAt(now: number): number {
  const d = new Date(now);
  if (seasonDays) d.setUTCHours(24, 0, 0, 0);
  else d.setHours(24, 0, 0, 0);
  return d.getTime();
}

/** Run `fn` on a season's calendar, then put back whichever was in use. */
export function onSeasonDays<T>(fn: () => T): T {
  const before = seasonDays;
  seasonDays = true;
  try {
    return fn();
  } finally {
    seasonDays = before;
  }
}

/** Run `fn` with the engine reading `clock`, then put back whatever it read before. */
export function withClock<T>(clock: Clock, fn: () => T): T {
  const before = source;
  source = clock;
  try {
    return fn();
  } finally {
    source = before;
  }
}
