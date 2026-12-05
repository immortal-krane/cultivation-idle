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
