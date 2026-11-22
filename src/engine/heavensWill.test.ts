import { describe, expect, it } from 'vitest';
import { TIDE_CHANCE_DAYS, TIDE_LANE_KINDS, TIDE_WILL_DAYS } from '../data/heavensWill';
import { newSimGame } from './balance/sim';
import { cultivationRate } from './systems/cultivation';
import { localDay } from './systems/festivals';
import {
  describeTide,
  nextTide,
  readHeavensCalendar,
  tickHeaven,
  tideInsightMult,
  tideOf,
  tidePct,
  tidesOnDay,
} from './systems/heavensWill';
import { addContribution } from './systems/sect';
import { castReading } from './systems/divination';
import { addItem } from './systems/inventory';

// Heaven's Will (roadmap stage 52, Release 1): tides on the real calendar, the same for everyone.

const DAY_MS = 86_400_000;
const start = Date.UTC(2026, 10, 1) / DAY_MS;

describe("Heaven's Will", () => {
  it('rolls the same tide for the same lane and cycle, everywhere', () => {
    expect(tideOf(0, 7)).toEqual(tideOf(0, 7));
    expect(tideOf(1, 7)).not.toEqual(tideOf(0, 7));
  });

  it('runs at most one tide a lane, each lane pulling on its own kinds, for as long as its nature says', () => {
    let quiet = 0;
    let both = 0;
    const kinds = new Set<string>();
    for (let day = start; day < start + 720; day++) {
      const tides = tidesOnDay(day);
      expect(tides.length).toBeLessThanOrEqual(2);
      expect(new Set(tides.map((t) => t.lane)).size).toBe(tides.length);
      if (!tides.length) quiet++;
      if (tides.length === 2) both++;
      for (const t of tides) {
        expect(TIDE_LANE_KINDS[t.lane]).toContain(t.target.kind);
        const [lo, hi] = t.will ? TIDE_WILL_DAYS : TIDE_CHANCE_DAYS;
        expect(t.endDay - t.startDay + 1).toBeGreaterThanOrEqual(lo);
        expect(t.endDay - t.startDay + 1).toBeLessThanOrEqual(hi);
        kinds.add(t.target.kind);
      }
    }
    // Mostly something in the air, sometimes two, now and then nothing.
    expect(quiet).toBeGreaterThan(0);
    expect(quiet).toBeLessThan(720 / 3);
    expect(both).toBeGreaterThan(720 / 10);
    expect(kinds.size).toBe(5);
  });

  it('always knows the next tide, and it begins after today', () => {
    for (let day = start; day < start + 100; day++) expect(nextTide(day).startDay).toBeGreaterThan(day);
  });

  it('is taken up by the tick, said once, and dropped when it passes', () => {
    const g = newSimGame(1);
    const s = g.state;
    let day = start;
    while (!tidesOnDay(day).some((t) => t.target.kind === 'dao')) day++;
    const noon = (d: number) => new Date(new Date(d * DAY_MS).getUTCFullYear(), new Date(d * DAY_MS).getUTCMonth(), new Date(d * DAY_MS).getUTCDate(), 12).getTime();
    expect(localDay(noon(day))).toBe(day);
    tickHeaven(g, noon(day));
    const tide = s.heaven.tides.find((t) => t.target.kind === 'dao')!;
    expect(tide).toBeTruthy();
    expect(s.log.some((l) => l.text.includes('The Heavens Turn'))).toBe(true);
    const logged = s.log.length;
    tickHeaven(g, noon(day));
    expect(s.log.length).toBe(logged);
    // Insight into that Dao follows the tide.
    if (tide.target.kind === 'dao') expect(tideInsightMult(s, tide.target.dao)).toBeCloseTo(1 + tidePct(tide) / 100);
    tickHeaven(g, noon(tide.endDay + 1));
    expect(s.heaven.tides.some((t) => t.key === tide.key)).toBe(false);
  });

  it('moves cultivation on its path, and the breakdown says why', () => {
    const g = newSimGame(1);
    const s = g.state;
    const before = cultivationRate(s, g.mods()).total;
    s.heaven.tides = [{ key: 'x', lane: 0, target: { kind: 'path', path: s.player.activePath }, tier: 2, favour: true, will: true, startDay: 0, endDay: 0 }];
    g.invalidate();
    const after = cultivationRate(s, g.mods());
    expect(after.total).toBeGreaterThan(before);
    expect(after.parts.some((p) => p.label.startsWith('Heaven favours'))).toBe(true);
  });

  it('moves what the sects pay', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.heaven.tides = [{ key: 'x', lane: 1, target: { kind: 'sects' }, tier: 0, favour: false, will: false, startDay: 0, endDay: 0 }];
    expect(addContribution(s, 100)).toBe(90);
    expect(s.sect.contribution).toBe(90);
  });

  it("Heaven's Calendar tells will from chance, the days left, and what comes next", () => {
    const g = newSimGame(1);
    const s = g.state;
    let day = start;
    while (tidesOnDay(day).length < 2) day++;
    const now = (day + 0.5) * DAY_MS;
    const text = readHeavensCalendar(s, now);
    for (const t of tidesOnDay(localDay(now))) {
      expect(text).toContain(describeTide(t));
      expect(s.heaven.read).toContain(t.key);
    }
    expect(text).toMatch(/In \d+ days?, heaven will/);
  });

  it('is cast as a Divination reading', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.skills.divination = { xp: 1e9, level: 99 } as never;
    addItem(s, 'fate_thread', 10_000);
    const said = castReading(g, 'heavensCalendar', Date.now());
    expect(said).toMatch(/heaven will/);
  });
});
