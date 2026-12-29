// What landsC2.ts asks and gives. That each of its activities can be done from start to end, and that nothing is wrong once it lies
// over its places, is waiting.test.ts, which takes up every file here.
//
//   npm test -- src/steam/spots/more/waiting/landsC2.test.ts --maxWorkers=2
import { describe, expect, it } from 'vitest';
import { priceOf } from '../../../../engine/systems/world/commission';
import { loadMore } from '../../list';
import { WAITING } from './landsC2';

const group = (id: string) => WAITING.find((w) => w.id === id)!.more[0];

describe('the Marsh, the second list', () => {
  it('the house’s own price is paid in silk, and asks no more stones than the usual one', async () => {
    const usual = (await loadMore()).flatMap((f) => f.more).find((m) => m.id === 'blackwindMarsh:quietLoomHouse')!.makers![0].makes;
    for (const m of group('priceInSilk').makers![0].makes) {
      expect(m.uses.map(([id]) => id), m.what).toEqual(['spider_silk']);
      const was = usual.find((x) => x.what === m.what)!;
      expect(priceOf(m), m.what).toBeLessThanOrEqual(priceOf(was));
      expect(m.bond ?? 0, m.what).toBe(was.bond ?? 0);
    }
  });
  it('the good column is for members, and pays no more than a day’s work there did', () => {
    const task = group('theGoodColumn').tasks![0];
    expect(task.when?.sect).toBe('bloodMoon');
    expect(task.pay).toEqual({ stones: 6 });
    expect(task.gives).toBeUndefined();
  });
});
