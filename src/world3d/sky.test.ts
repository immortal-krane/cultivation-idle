import { describe, expect, it } from 'vitest';
import { REGION_MAP } from '../data/map';
import { calendarAt } from '../engine/systems/time';
import { DAY_REAL_SEC } from '../data/time';
import { LAND } from './regions';
import { skyAt, tint, weatherAt } from './sky';

/** Time of day and weather (sky.ts), from the game's own clock. */

const land = LAND.azureFoothills;

describe('the light through the day', () => {
  it('is the game clock’s hour: day between six and six, night outside it', () => {
    for (let hour = 0; hour < 24; hour++) {
      const worldSec = (hour / 24) * DAY_REAL_SEC + 1;
      const cal = calendarAt(worldSec);
      const sky = skyAt(cal.dayProgress, land);
      if (hour >= 9 && hour <= 15) expect(sky.night, `${hour}:00`).toBeLessThan(0.05);
      if (hour <= 3 || hour >= 21) expect(sky.night, `${hour}:00`).toBeGreaterThan(0.95);
      // Whatever the hour, never too dark to see where you are going.
      expect(sky.sun).toBeGreaterThanOrEqual(0.6);
      expect(sky.sky).toBeGreaterThanOrEqual(0.75);
    }
  });

  it('has a twilight: half light a quarter hour after sunset, not night at once', () => {
    const dusk = skyAt(0.75 + 0.25 / 24, land);
    expect(dusk.night).toBeGreaterThan(0.3);
    expect(dusk.night).toBeLessThan(0.8);
  });

  it('is gold at sunrise and sunset, and not at noon or midnight', () => {
    expect(skyAt(0.25, land).golden).toBeGreaterThan(0.8);
    expect(skyAt(0.75, land).golden).toBeGreaterThan(0.8);
    expect(skyAt(0.5, land).golden).toBe(0);
    expect(skyAt(0, land).golden).toBe(0);
  });

  it('comes from above, from the sun by day and the moon by night', () => {
    for (let p = 0; p < 1; p += 0.01) {
      const d = skyAt(p, land).dir;
      expect(Math.hypot(d.x, d.y, d.z)).toBeCloseTo(1, 6);
      expect(d.y).toBeGreaterThan(0.1);
    }
    expect(skyAt(0.5, land).dir.y).toBeGreaterThan(skyAt(0.3, land).dir.y);
  });

  it('turns every colour towards blue at night and towards gold at dusk', () => {
    const blue = (c: string) => parseInt(c.slice(5, 7), 16) - parseInt(c.slice(1, 3), 16);
    expect(tint('#cfe0e6', skyAt(0.5, land))).toBe('#cfe0e6');
    expect(blue(tint('#c9b58a', skyAt(0, land)))).toBeGreaterThan(blue('#c9b58a'));
    expect(blue(tint('#cfe0e6', skyAt(0.75, land)))).toBeLessThan(blue('#cfe0e6'));
  });
});

describe('the weather', () => {
  it('is each region’s own, as its data describes it', () => {
    const at = (id: string, hour = 14, day = 3) => weatherAt(id, day, hour, 'summer', LAND[id].seed);
    expect(at('azureFoothills', 8).kind).toBe('mist');
    expect(at('blackwindMarsh').kind).toBe('mist');
    expect(at('emberWastes').kind).toBe('ash');
    expect(['storm', 'rain']).toContain(at('leviathanCoast').kind);
    expect(at('soulValley').kind).toBe('motes');
    expect(at('fallenBattlefield').kind).toBe('dust');
    expect(weatherAt('frostpeak', 5, 12, 'winter', LAND.frostpeak.seed).kind).toBe('snow');
  });

  it('is the same for the same place, day and hour, and changes from day to day', () => {
    for (const r of REGION_MAP) {
      const seed = LAND[r.id].seed;
      expect(weatherAt(r.id, 9, 13, 'autumn', seed)).toEqual(weatherAt(r.id, 9, 13, 'autumn', seed));
    }
    const kinds = new Set([...Array(30).keys()].map((d) => weatherAt('leviathanCoast', d, 12, 'summer', LAND.leviathanCoast.seed).kind));
    expect(kinds.size).toBeGreaterThan(1);
  });

  it('always has a name to show, and a strength between none and all', () => {
    for (const r of REGION_MAP) {
      for (let d = 0; d < 10; d++) {
        const w = weatherAt(r.id, d, d * 2, 'spring', LAND[r.id].seed);
        expect(w.label.length).toBeGreaterThan(2);
        expect(w.strength).toBeGreaterThanOrEqual(0);
        expect(w.strength).toBeLessThanOrEqual(1);
      }
    }
  });
});
