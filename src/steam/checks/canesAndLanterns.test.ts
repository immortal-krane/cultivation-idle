// Willowmere, seen in the pictures of 31 December: canes that were stumps, a dark lantern beside the one that burns, and a herd on a doorstep.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Row { id?: string; piece?: string; model?: string; how?: string; at: At; by?: number }
interface Place { entries: { places?: { near: At; about?: { what: string }[] }[] }; run: { things: Record<string, { at: At; on?: string }>; changed: Row[]; motions?: Row[]; beasts?: Row[] } }
const { places } = JSON.parse(readFileSync('shared/world/spots/willowmere.json', 'utf8')) as { places: Record<string, Place> };
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('what is to be told by eye in Willowmere can be told', () => {
  it('the canes stand, eight sway and five are still', () => {
    const { motions = [], changed } = places.whistlingCanes.run, canes = motions.filter((m) => /^(cane|still)\d$/.test(m.piece ?? ''));
    expect(canes.map((m) => m.model)).toEqual(Array(13).fill('trees/bamboo'));
    expect(canes.filter((m) => m.how === 'sway' && m.piece!.startsWith('cane'))).toHaveLength(8);
    expect(canes.filter((m) => m.how === 'show' && m.piece!.startsWith('still'))).toHaveLength(5);
    expect(changed.find((c) => c.id === 'newCanes')?.model).toBe('trees/bamboo');
  });
  it('the dark lantern of the crossing goes when the bright one comes, on the same foot', () => {
    const { entries, run } = places.twoLanternCrossing, lit = run.changed.find((c) => c.id === 'bothLanterns')!, dark = run.changed.find((c) => c.id === 'not:bothLanterns');
    expect(entries.places!.flatMap((p) => p.about ?? []).filter((a) => a.what === 'crossingLanternOut')).toHaveLength(0);
    expect(dark?.model).toBe('crossingLanternOut');
    expect(dark?.at).toEqual(lit.at);
    expect(far(lit.at, run.things.lantern.at)).toBeLessThan(2.2);
  });
  it('the herd grazes well away from every house', () => {
    const { entries, run } = places.hoofmarshStud, herd = run.beasts!.find((b) => b.id === 'herd')!;
    expect(Math.min(...entries.places!.map((p) => far(p.near, herd.at)))).toBeGreaterThan(18);
  });
});
