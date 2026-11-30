import { describe, expect, it } from 'vitest';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../data/time';
import { WEATHER_EFFECTS } from '../data/weather';
import { weatherAt } from '../world3d/sky';
import { LAND } from '../world3d/regions';
import { Game } from './game';
import { createInitialState } from './state';
import { growthRate } from './systems/farming';
import { fieldsHalted, seasonAmbushMult, seasonDaysLeft, tickSeasonWarning, weatherAmbushMult, weatherFarmingMult, weatherNow } from './systems/weather';
import { roadDaysTo } from './systems/map';
import { addItem, consumePill } from './systems/inventory';
import { ITEMS } from '../data/items';

// Roadmap stage 57, Release 1: weather that counts and seasons you prepare for.

function game(): Game {
  const g = new Game(createInitialState(17, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return g;
}

const SEASON = DAYS_PER_MONTH * 3 * DAY_REAL_SEC;

describe('weather that counts', () => {
  it('every weather the walk can show says what it does', () => {
    for (const e of Object.values(WEATHER_EFFECTS)) expect(e.words.length).toBeGreaterThan(10);
  });

  it('is the walk’s own weather for the land you stand in', () => {
    const g = game();
    g.state.map.regionId = 'leviathanCoast';
    const day = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    const w = weatherNow(g.state);
    expect(['storm', 'rain']).toContain(w.kind);
    expect(w.kind).toBe(weatherAt('leviathanCoast', day, Math.floor(((g.state.time.worldSec % DAY_REAL_SEC) / DAY_REAL_SEC) * 24), 'spring', LAND.leviathanCoast.seed).kind);
  });

  it('mist halves the chance of an ambush; the marsh is always misted', () => {
    const g = game();
    g.state.map.regionId = 'blackwindMarsh';
    expect(weatherNow(g.state).kind).toBe('mist');
    expect(weatherAmbushMult(g.state)).toBe(0.5);
  });

  it('rain quickens the fields', () => {
    const g = game();
    g.state.map.regionId = 'venomJungle';
    // Find a day of warm rain in the jungle.
    for (let d = 0; d < 40 && weatherNow(g.state).kind !== 'rain'; d++) g.state.time.worldSec += DAY_REAL_SEC;
    expect(weatherNow(g.state).kind).toBe('rain');
    expect(weatherFarmingMult(g.state)).toBe(1.25);
  });
});

describe('seasons you prepare for', () => {
  it('counts the days left in the season, and warns the day before it turns', () => {
    const g = game();
    g.state.time.worldSec = 0;
    expect(seasonDaysLeft(0)).toBe(90);
    const lastDay = SEASON - DAY_REAL_SEC;
    expect(seasonDaysLeft(lastDay)).toBe(1);
    const before = g.state.log.length;
    g.state.time.worldSec = lastDay + 1;
    tickSeasonWarning(g, lastDay - 1);
    expect(g.state.log.length).toBe(before + 1);
    expect(g.state.log.at(-1)!.text).toMatch(/Summer comes tomorrow/);
    // Said once, not every tick of that day.
    tickSeasonWarning(g, lastDay + 1);
    expect(g.state.log.length).toBe(before + 1);
  });

  it('winter stops fields with no Herb Garden, and a Herb Garden shelters them', () => {
    const g = game();
    g.state.map.regionId = 'soulValley';
    g.state.time.worldSec = SEASON * 3 + DAY_REAL_SEC * 5;
    g.state.abode.rooms.herbGarden = 0;
    expect(fieldsHalted(g.state)).toBe(true);
    expect(growthRate(g)).toBe(0);
    g.state.abode.rooms.herbGarden = 1;
    expect(fieldsHalted(g.state)).toBe(false);
    expect(growthRate(g)).toBeGreaterThan(0);
  });
});

describe('each season’s cost', () => {
  const at = (g: Game, seasonIndex: number) => (g.state.time.worldSec = SEASON * seasonIndex + DAY_REAL_SEC * 5);

  it('spring floods add a day to the river and marsh roads, and only those', () => {
    const g = game();
    g.state.map.regionId = 'azureFoothills';
    at(g, 1);
    const dry = roadDaysTo(g.state, 'willowmere');
    const soul = roadDaysTo(g.state, 'soulValley');
    at(g, 0);
    expect(roadDaysTo(g.state, 'willowmere')).toBe(dry + 1);
    expect(roadDaysTo(g.state, 'soulValley')).toBe(soul);
  });

  it('summer heat makes a pill leave a fifth more toxicity', () => {
    const g = game();
    const pillId = Object.keys(ITEMS).find((id) => (ITEMS[id].pill?.toxicity ?? 0) > 0 && ITEMS[id].pill?.heal)!;
    const dose = (season: number) => {
      at(g, season);
      g.state.player.toxicity = 0;
      addItem(g.state, pillId, 1);
      consumePill(g, pillId, true);
      return g.state.player.toxicity;
    };
    const spring = dose(0);
    expect(dose(1)).toBeCloseTo(spring * 1.2);
  });

  it('autumn stirs half again the ambushes', () => {
    const g = game();
    at(g, 2);
    expect(seasonAmbushMult(g.state)).toBe(1.5);
    at(g, 1);
    expect(seasonAmbushMult(g.state)).toBe(1);
  });
});
