// The scorpions of Emberhook sit on the walls by night, as everybody there says, and not in the middle of the street.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Beast { id: string; does: string; at: [number, number]; up?: number; facing?: number }
const { run } = (JSON.parse(readFileSync('shared/world/spots/emberWastes.json', 'utf8')) as { places: Record<string, { run: { beasts: Beast[] } }> }).places.townEmberhook;
/** The two walls, as they stand in the built land: a corner, the other corner, and the way the wall looks. */
const WALLS = [{ from: [6102.28, -1695.81], to: [6099.94, -1685.45], looks: 77 }, { from: [6081.37, -1708.91], to: [6086.33, -1708.56], looks: 176 }];

describe('the scorpions of Emberhook', () => {
  it.each(run.beasts.map((b) => [b.id, b] as const))('%s sits on a wall, over a hand and under an eye', (_id, b) => {
    expect(b.does).toBe('clings');
    expect(b.up).toBeGreaterThan(1.4);
    expect(b.up).toBeLessThan(2.3);
    const off = WALLS.map(({ from: [e, n], to: [f, m], looks }) => {
      const l = Math.hypot(f - e, m - n), along = ((b.at[0] - e) * (f - e) + (b.at[1] - n) * (m - n)) / l, off = Math.abs((b.at[0] - e) * (m - n) - (b.at[1] - n) * (f - e)) / l;
      return along > 0 && along < l && looks === b.facing ? off : Infinity;
    });
    expect(Math.min(...off)).toBeLessThan(0.15);
  });
  it('there are five of them', () => { expect(run.beasts).toHaveLength(5); });
});
