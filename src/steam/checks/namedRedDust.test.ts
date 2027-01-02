// Red Dust: the guild's own hall, a board at the Inward Circle, rock where a bridge and a bank hung in the air, and the things the words name.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Stand { what: string; at: At; up?: number }
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const { places } = read('shared/world/spots/redDust.json') as { places: Record<string, { run: { things: Record<string, { at: At; on?: string }> } }> };
const text = readFileSync('unity/AscendantDaoSteam/Assets/World/Regions/redDust.json', 'utf8');
const stands = (JSON.parse(text) as { stands: { things: Stand[] }[] }).stands.flatMap((s) => s.things);
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearest = (what: string, at: At) => Math.min(...stands.filter((s) => s.what === what).map((s) => far(s.at, at)));

describe('what Red Dust tells of is there', () => {
  it.each([
    ['dustwheelCircle', 'line', 'noticeBoard', 2.2],
    ['dustwheelCircle', 'wheels', 'cartWheelRoll', 2.2],
    ['hollowReedCamp', 'reeds', 'nature/reedClump', 2.2],
    ['twinRopes', 'rock', 'nature/rock2', 0.5],
    ['redOrgan', 'throat', 'boulderSplit', 3.5],
    ['mapMendersRoof', 'telescope', 'spyglassPost', 2],
    ['widowGourdsMelonField', 'scarecrow', 'scarecrowBig', 2.5],
    ['dustDevilsParliament', 'stone', 'answerStone', 2],
    ['dustDevilsParliament', 'middle', 'dustRings', 0.5],
  ] as const)('%s, %s: a %s', (place, thing, what, near) => {
    expect(nearest(what, places[place].run.things[thing].at)).toBeLessThanOrEqual(near);
  });
  it('the passes, the hat, the turned row and the doorpost are where one asks', () => {
    const at = (p: string, t: string) => places[p].run.things[t].at;
    expect(far(at('hollowReedCamp', 'rack'), [109.3, -1544.2])).toBeLessThan(2); // the rack as built
    expect(far(at('dustDevilsParliament', 'hat'), [3005, -2295])).toBeLessThan(1.6);
    expect(far(at('widowGourdsMelonField', 'row'), [2701.2, 636.33])).toBeLessThan(2);
    expect(places.fordkeepersRest.run.things.doorpost.on).toBe('waysideShrine#1');
  });
  it('no courier bag hangs under the ground', () => {
    const bags = stands.filter((s) => s.what === 'courierBag');
    expect(bags.length).toBe(3);
    for (const b of bags) expect(b.up ?? 0).toBeGreaterThan(0.9); // it hangs from its top
  });
});

describe('the guild, the bridge and the ring', () => {
  it('the guild has a hall, and its scales stand beside it', () => {
    const hall = stands.find((s) => s.what === 'guildHallRed')!, scales = /"greatScales", "at": \[(24\d\d[\d.]*), ?(-1\d+[\d.]*)\]/.exec(text)!;
    expect(far(hall.at, [Number(scales[1]), Number(scales[2])])).toBeLessThan(20);
  });
  it.each([['the bridge’s west end', [3786, -382], 8, 7], ['the bridge’s east end', [3820.5, -363], 7, 4], ['the ring’s bank, north', [2080, -327], 8, 5], ['the ring’s bank, south', [2066, -362], 12, 8]] as const)('%s has rock before it', (_, at, round, many) => {
    expect(stands.filter((s) => s.what.startsWith('nature/rock') && far(s.at, at as unknown as At) <= round).length).toBeGreaterThanOrEqual(many);
  });
});
