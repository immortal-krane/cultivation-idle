import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Run { beasts?: { id: string; beast: string; at: At; facing: number }[]; stops: Record<string, { at: At }>; changed: { stop?: string; model?: string; at?: At }[] }
const run = (land: string, place: string) => (JSON.parse(readFileSync(`shared/world/spots/${land}.json`, 'utf8')) as { places: Record<string, { run: Run }> }).places[place].run;
const clearings = (land: string) => (JSON.parse(readFileSync(`unity/AscendantDaoSteam/Assets/World/Regions/${land}.json`, 'utf8')) as { look: { patches: { at: At; half: At; clumps?: number }[] } }).look.patches.filter((p) => p.clumps === 2);
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('the sled with the little bells', () => {
  const sled: At = [184.84, 2333.86], turn = (307 * Math.PI) / 180, ahead: At = [Math.sin(turn), Math.cos(turn)];
  const deer = run('frostpeak', 'sledOfLittleBells').beasts ?? [];
  it('has two deer before it, side by side, looking the way it goes', () => {
    expect(deer.map((d) => d.beast)).toEqual(['whiteStag', 'whiteStag']);
    for (const d of deer) {
      const out = (d.at[0] - sled[0]) * ahead[0] + (d.at[1] - sled[1]) * ahead[1];
      expect(out).toBeGreaterThan(3); expect(out).toBeLessThan(4); expect(d.facing).toBe(307);
    }
    expect(far(deer[0].at, deer[1].at)).toBeGreaterThan(0.9);
  });
});

describe('no tree stands in the sled at the stops that were wooded', () => {
  it.each([['frostpeak', 'sledOfLittleBells', ['pond', 'inn', 'steps']]] as const)('%s: %s', (land, place, stops) => {
    const { changed } = run(land, place), clear = clearings(land);
    for (const stop of stops) {
      const put = changed.filter((c) => c.stop === stop && c.at);
      expect(put.length).toBeGreaterThan(0);
      // the edge of a clearing is ragged: only the inner six tenths are surely bare
      expect(clear.some((p) => put.every((c) => far(c.at!, p.at) <= p.half[0] * 0.6)), stop).toBe(true);
    }
  });
});
