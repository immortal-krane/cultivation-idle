import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { boltInterval, FASTEST_BOLT_MS, mayFlash } from './tribulationTiming';

const storms = REALMS.filter((r) => r.tribulation).map((r) => ({ name: r.name, bolts: r.tribulation!.bolts }));

describe('the pace of a tribulation', () => {
  it('covers every realm that has one', () => {
    expect(storms.length).toBeGreaterThan(10);
  });

  it('lets a short storm be watched and keeps a long one short', () => {
    for (const { name, bolts } of storms) {
      const total = bolts * boltInterval(bolts);
      expect(total, `${name}: ${bolts} bolts go by too fast to see`).toBeGreaterThanOrEqual(5_000);
      expect(total, `${name}: ${bolts} bolts take too long to sit through`).toBeLessThanOrEqual(22_000);
    }
  });

  it('never flashes the whole screen more than three times in any second', () => {
    // Replay the fastest storm's bolts through the same rule the scene uses, and count the flashes
    // in every one-second window.
    for (const { name, bolts } of storms) {
      const gap = boltInterval(bolts);
      const flashes: number[] = [];
      let last = -Infinity;
      for (let i = 0; i < bolts; i++) {
        const t = i * gap;
        if (mayFlash(t, last)) {
          flashes.push(t);
          last = t;
        }
      }
      const worst = Math.max(...flashes.map((t) => flashes.filter((u) => u >= t && u < t + 1000).length));
      expect(worst, `${name}: ${worst} flashes in one second`).toBeLessThanOrEqual(3);
    }
    // The rule itself bites: at the fastest pace, flashing on every bolt would break the limit.
    expect(1000 / FASTEST_BOLT_MS).toBeGreaterThan(3);
  });
});
