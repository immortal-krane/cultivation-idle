// The Straw Army is three hundred, as its words say (E323.2a): thirty ranks of ten, none through another, on ground made level for them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Piece { model: string; near: [number, number]; facing: number }
const army = (JSON.parse(readFileSync('shared/world/spots/fallenBattlefield.json', 'utf8')) as { places: Record<string, { entries: { places: Piece[]; sites: { at: number[]; radius: number }[]; mounds: { at: number[]; radius: number }[] } }> }).places.strawArmy.entries;
const ranks = army.places.filter((p) => /^strawRank(Red|Blue)$/.test(p.model));

describe('the Straw Army', () => {
  it('stands in thirty ranks of ten', () => { expect(ranks).toHaveLength(30); });
  it('is two hosts of fifteen ranks, each in its own colour and its own block', () => {
    const along = (p: Piece) => p.near[0] * Math.cos((p.facing * Math.PI) / 180) - p.near[1] * Math.sin((p.facing * Math.PI) / 180);
    const [red, blue] = ['strawRankRed', 'strawRankBlue'].map((m) => ranks.filter((p) => p.model === m).map(along));
    expect([red.length, blue.length]).toEqual([15, 15]);
    expect(Math.min(...red) > Math.max(...blue) || Math.min(...blue) > Math.max(...red)).toBe(true);
  });
  it('leaves room to walk between one rank and the next', () => {
    for (const a of ranks) for (const b of ranks) {
      if (a === b) continue;
      const t = (a.facing * Math.PI) / 180, e = b.near[0] - a.near[0], n = b.near[1] - a.near[1];
      const deep = Math.abs(e * Math.sin(t) + n * Math.cos(t)), along = Math.abs(e * Math.cos(t) - n * Math.sin(t));
      expect(deep > 2 || along > 15, `${a.near} and ${b.near}`).toBe(true);
    }
  });
  it('stands on level ground to the last man', () => {
    const floors = [...army.sites, ...army.mounds];
    for (const r of ranks) for (const s of [-7, 0, 7]) {
      const t = (r.facing * Math.PI) / 180, e = r.near[0] + s * Math.cos(t), n = r.near[1] - s * Math.sin(t);
      expect(floors.some((f) => Math.hypot(f.at[0] - e, f.at[1] - n) <= f.radius), `${e}, ${n}`).toBe(true);
    }
  });
});
