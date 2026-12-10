import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { cultivationSkyNow, fieldsSkyNow, gatherSkyAhead, gatherSkyNow, secUntilDayNightTurns, secUntilSeasonTurns } from './systems/seasonNow';
import { roomNext } from './systems/roomNext';
import { gatherTimeBonusPct } from './systems/time';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../data/time';
import { SKILL_ACTIONS } from '../data/skills';
import { SPECIES_BY_EGG } from '../data/beasts';
import { ITEMS } from '../data/items';

// The Foundations audit, 8 Dec 2026: an action says the one season, hour or weather bonus on it and
// when it ends; a room says what its next level opens against what waits on it.

const SEASON_SEC = DAY_REAL_SEC * DAYS_PER_MONTH * 3;

function newGame(): Game {
  const g = new Game(createInitialState(31, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  return g;
}

describe('the sky on an action, and when it ends', () => {
  it('names the season on a gathering card with the time to the next season', () => {
    const g = newGame();
    const s = g.state;
    // Midday on day 10 of spring.
    s.time.worldSec = 10 * DAY_REAL_SEC + DAY_REAL_SEC / 2;
    const grass = SKILL_ACTIONS.gather_spirit_grass;
    const sky = gatherSkyNow(s, grass)!;
    expect(sky.source).toBe('season');
    expect(sky.label).toBe('Spring');
    expect(sky.endsAt).toBe('summer');
    expect(sky.endsInSec).toBe(SEASON_SEC - s.time.worldSec);
    expect(sky.worldDays).toBe(Math.floor(sky.endsInSec / DAY_REAL_SEC));
    // Spirit Grass's own spring bonus, inside what the game gives in all.
    expect(sky.pct).toBe(20);
    expect(gatherTimeBonusPct(s, grass)).toBeGreaterThanOrEqual(20);
    // A summer herb in spring: nothing now, and summer named ahead.
    const lily = SKILL_ACTIONS.gather_flame_lily;
    if (!gatherSkyNow(s, lily)) expect(gatherSkyAhead(s, lily)).toMatchObject({ season: 'summer', pct: 20, startsInSec: SEASON_SEC - s.time.worldSec });
  });

  it('counts the night to dawn, and the day to dusk', () => {
    expect(secUntilDayNightTurns(0)).toBe((6 / 24) * DAY_REAL_SEC);
    expect(secUntilDayNightTurns(DAY_REAL_SEC / 2)).toBe((6 / 24) * DAY_REAL_SEC);
    expect(secUntilDayNightTurns((20 / 24) * DAY_REAL_SEC)).toBeCloseTo((10 / 24) * DAY_REAL_SEC);
    expect(secUntilSeasonTurns(SEASON_SEC - 1)).toBe(1);
  });

  it('gives cultivation its largest sky bonus with an end, and winter fields their spring', () => {
    const g = newGame();
    const s = g.state;
    s.time.worldSec = DAY_REAL_SEC / 2;
    const sky = cultivationSkyNow(s);
    // A wood manual by day: yang qi, until dusk.
    expect(sky?.source).toBe('hour');
    expect(sky?.endsAt).toBe('dusk');
    expect(sky?.pct).toBeGreaterThan(0);
    // Winter with no Herb Garden: the fields stand still until spring.
    s.time.worldSec = SEASON_SEC * 3 + DAY_REAL_SEC;
    s.abode.rooms.herbGarden = 0;
    expect(fieldsSkyNow(s)).toMatchObject({ label: 'Winter', endsAt: 'spring', endsInSec: SEASON_SEC - DAY_REAL_SEC });
  });
});

describe('what a room’s next level opens', () => {
  it('ties the next incubator to an egg that waits', () => {
    const g = newGame();
    const s = g.state;
    const egg = Object.keys(SPECIES_BY_EGG)[0];
    s.abode.rooms.beastPen = 1;
    s.beasts.incubators[0] = { eggItem: egg, progressSec: 0 };
    s.bank[egg] = 1;
    const next = roomNext(s, 'beastPen')!;
    expect(next.opens).toBe('a second incubator');
    expect(next.why).toBe(`your ${ITEMS[egg].name} is waiting.`);
    // With a free incubator, nothing waits on the pen.
    s.beasts.incubators[0] = null;
    expect(roomNext(s, 'beastPen')!.why).toBeUndefined();
    // A full pen says nothing more.
    s.abode.rooms.beastPen = 5;
    expect(roomNext(s, 'beastPen')).toBeNull();
  });

  it('says the Herb Garden shelters the fields in winter', () => {
    const g = newGame();
    const s = g.state;
    s.time.worldSec = SEASON_SEC * 3 + DAY_REAL_SEC;
    expect(roomNext(s, 'herbGarden')).toMatchObject({ why: 'it is winter now, and your fields stand still.' });
    s.abode.rooms.herbGarden = 1;
    expect(roomNext(s, 'herbGarden')).toBeNull();
  });
});
