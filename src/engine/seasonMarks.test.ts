import { describe, expect, it } from 'vitest';
import { newRankedCharacter } from './rankedAscent';
import { deserialize } from './save';
import { firstWords, seasonMarks } from './seasonMarks';

const START = Date.UTC(2026, 11, 20, 18);
const born = () => deserialize(newRankedCharacter(5, START, { name: 'Lin', gender: 'female', path: 'jian' }).json);

describe('season firsts and deeds', () => {
  it('a new cultivator has none', () => {
    expect(seasonMarks(born())).toEqual({ firsts: [], deeds: [] });
  });

  it('reads realm firsts from Foundation on, boss firsts from kills, and deeds from what was done', () => {
    const s = born();
    s.player.realm = 3;
    s.stats.kill_moonshadowWolfKing = 1;
    s.stats.hunted_frostWyrm = 2;
    s.stats.tribulationsSurvived = 1;
    s.lastUpdate = s.createdAt + 50 * 3_600_000;
    const m = seasonMarks(s);
    expect(m.firsts).toEqual(['realm:2', 'realm:3', 'boss:moonshadowWolfKing', 'boss:frostWyrm']);
    // At Core Formation the Wolf King came too late for its deed; no failed breakthrough, within three days.
    expect(m.deeds).toEqual(['cleanClimb', 'swiftCore', 'storm']);
    s.stats.breakthroughFailures = 1;
    s.lastUpdate = s.createdAt + 80 * 3_600_000;
    expect(seasonMarks(s).deeds).toEqual(['storm']);
  });

  it('the Wolf King deed counts only before Foundation', () => {
    const s = born();
    s.player.realm = 1;
    s.stats.kill_moonshadowWolfKing = 1;
    expect(seasonMarks(s).deeds).toContain('wolfKing');
  });

  it('says a first in words', () => {
    expect(firstWords('realm:3')).toBe('First to Core Formation');
    expect(firstWords('boss:frostWyrm')).toMatch(/^First to slay /);
  });
});
