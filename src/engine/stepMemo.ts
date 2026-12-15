/**
 * Answers remembered for one game step (2026-12-14, PERFORMANCE-PLAN part 4). A few lookups are asked
 * thousands of times a step and give the same answer all through it (which ability Enlightened Soul
 * holds walked every remembered Dao on each ask): a day away took a late cultivator a minute to catch up.
 *
 * A remembered answer is good only inside `Game.step`, and only until the game is told something
 * changed (`invalidate`). Outside a step, `stepStamp` is -1 and every lookup is worked out fresh, so a
 * page, a test or a change made between steps never sees an old answer.
 */
let stamp = 0;
let depth = 0;

export function stepMemoOpen(): void {
  if (depth++ === 0) stamp++;
}

export function stepMemoClose(): void {
  if (depth > 0) depth--;
  if (depth === 0) stamp++;
}

/** Something changed (Game.invalidate): what was remembered in this step is worked out again. */
export function stepMemoForget(): void {
  stamp++;
}

/** The current step's stamp, or -1 outside a step, when nothing may be remembered. */
export function stepStamp(): number {
  return depth > 0 ? stamp : -1;
}
