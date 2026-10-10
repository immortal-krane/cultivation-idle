import { describe, expect, it } from 'vitest';
import { GATHER_SEC, newStormClock, radiusFor, settleFor, tickStorm, warnFor, type Me } from './storm';

// Heaven's lightning in the walk (storm.ts): when the marks come, and what it takes to get out from
// under one.

const DT = 1 / 30;

/** Runs a whole storm against somebody moving by `move`, and counts the grazes. */
function weather(total: number, move: (t: number, me: Me, settled: boolean) => void): { grazes: number; strikes: number } {
  const c = newStormClock(0);
  const me: Me = { x: 0, z: 0, vx: 0, vz: 0 };
  let grazes = 0;
  let strikes = 0;
  for (let t = 0; t < 600 && strikes < total; t += DT) {
    move(t, me, !!c.mark?.settled);
    me.x += me.vx * DT;
    me.z += me.vz * DT;
    const r = tickStorm(c, DT, me, total);
    if (r.struck) {
      strikes++;
      if (r.graze) grazes++;
    }
  }
  return { grazes, strikes };
}

describe('a storm overhead', () => {
  it('gathers before the first mark, then strikes every bolt it has, and no more', () => {
    const c = newStormClock(0);
    const me = { x: 0, z: 0, vx: 0, vz: 0 };
    for (let t = 0; t < GATHER_SEC - 0.1; t += DT) tickStorm(c, DT, me, 3);
    expect(c.mark).toBeNull();
    const r = weather(3, () => {});
    expect(r.strikes).toBe(3);
  });

  it('finds whoever stands still, every time', () => {
    expect(weather(20, () => {}).grazes).toBe(0);
  });

  it('is not escaped by running in a straight line', () => {
    const run = weather(20, (_t, me) => {
      me.vx = 0;
      me.vz = 10;
    });
    expect(run.grazes).toBe(0);
  });

  it('is escaped by turning out from under the mark once it settles, more easily early than late', () => {
    // Running one way until the mark settles, then cutting hard across.
    const dodge = (_t: number, me: Me, settled: boolean) => {
      me.vx = settled ? 10 : 0;
      me.vz = settled ? 0 : 10;
    };
    const early = weather(10, dodge);
    expect(early.grazes).toBeGreaterThanOrEqual(8);
    // Late in a long storm the marks are wide and settle late: a walking turn no longer clears them.
    expect(radiusFor(60)).toBeGreaterThan(5 * settleFor(60));
    expect(warnFor(60)).toBeLessThan(warnFor(0));
  });
});
