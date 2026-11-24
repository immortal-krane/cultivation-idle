import { describe, expect, it } from 'vitest';
import { HOURGLASS_MAX_LEVEL, hourglassYears } from '../data/lifespan';
import { MERCHANTS, MERCHANT_ROAD_DAYS, MERCHANT_STAY_DAYS } from '../data/merchants';
import { PROFILE_STATUSES } from '../data/profileStatus';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { deserialize } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { lifespanNotice } from './systems/goals';
import { addItem } from './systems/inventory';
import { effectiveLifespan, hourglassBlocker, hourglassFloor, hourglassPreview, turnHourglass } from './systems/legacy';
import { merchantStock, merchantWhere, layOutStalls } from './systems/merchants';
import { lastBreakthroughChange } from './systems/cultivation';

function made(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

const setAge = (g: Game, years: number) => {
  g.state.player.bornWorldSec = g.state.time.worldSec - (years - 16) * 86400;
  g.state.player.ageYears = years;
};

describe('the Hourglass of Borrowed Years', () => {
  it('shows the cost it then takes, and the effect it then gives', () => {
    const g = made();
    addItem(g.state, 'hourglass_borrowed_years', 1);
    const pv = hourglassPreview(g.state);
    const left = effectiveLifespan(g.state, g.mods()) - g.state.player.ageYears;
    expect(pv.years).toBe(hourglassYears(g.state.player.realm));
    expect(turnHourglass(g)).toBe(true);
    const after = effectiveLifespan(g.state, g.mods()) - g.state.player.ageYears;
    expect(left - after).toBeCloseTo(pv.years, 6);
    const buff = g.state.buffs.find((b) => b.id === 'hourglassBorrowed')!;
    expect(buff.modifiers[0].value).toBe(pv.pct);
    expect(buff.remainingSec).toBe(pv.durationSec);
  });

  it('is refused when you do not hold it, or when it would leave too little life', () => {
    const g = made();
    expect(hourglassBlocker(g.state, g.mods())).toMatch(/do not hold/);
    addItem(g.state, 'hourglass_borrowed_years', 1);
    expect(hourglassBlocker(g.state, g.mods())).toBeNull();
    const span = effectiveLifespan(g.state, g.mods());
    const cost = hourglassPreview(g.state).years;
    const floor = hourglassFloor(g.state, g.mods());
    setAge(g, span - cost - floor + 1);
    expect(hourglassBlocker(g.state, g.mods())).toMatch(/fewer than/);
    const before = g.state.player.lifespanBonus;
    expect(turnHourglass(g)).toBe(false);
    expect(g.state.player.lifespanBonus).toBe(before);
    setAge(g, span - cost - floor);
    expect(hourglassBlocker(g.state, g.mods())).toBeNull();
  });

  it('is refused while time away is caught up', () => {
    const g = made();
    addItem(g.state, 'hourglass_borrowed_years', 1);
    expect(hourglassBlocker(g.state, g.mods(), true)).toMatch(/never while you are away/);
    g.catchingUp = () => true;
    expect(turnHourglass(g)).toBe(false);
    expect(g.state.buffs.some((b) => b.id === 'hourglassBorrowed')).toBe(false);
  });

  it('levels up each turn to a cap, and the boost grows; the boost expires', () => {
    const g = made();
    addItem(g.state, 'hourglass_borrowed_years', 1);
    g.state.player.lifespanBonus += 1000;
    const pcts: number[] = [];
    for (let i = 0; i < HOURGLASS_MAX_LEVEL + 2; i++) {
      pcts.push(hourglassPreview(g.state).pct);
      expect(turnHourglass(g)).toBe(true);
    }
    expect(g.state.treasures.hourglassLevel).toBe(HOURGLASS_MAX_LEVEL);
    expect(pcts[0]).toBeLessThan(pcts[HOURGLASS_MAX_LEVEL - 1]);
    expect(pcts[HOURGLASS_MAX_LEVEL]).toBe(pcts[HOURGLASS_MAX_LEVEL - 1]);
    expect(g.state.buffs.filter((b) => b.id === 'hourglassBorrowed')).toHaveLength(1);
    g.step(8000);
    expect(g.state.buffs.some((b) => b.id === 'hourglassBorrowed')).toBe(false);
  });

  it('appears in the lifespan warning once the life is running out', () => {
    const g = made();
    addItem(g.state, 'hourglass_borrowed_years', 1);
    setAge(g, effectiveLifespan(g.state, g.mods()) - 5);
    expect(lifespanNotice(g)).toMatch(/Hourglass of Borrowed Years/);
  });
});

describe('a merchant stall holds for the whole visit', () => {
  const m = MERCHANTS[0];
  const cycle = MERCHANT_STAY_DAYS + MERCHANT_ROAD_DAYS;
  const arrive = (g: Game, visitDelta: number) => {
    // A day on which this merchant is on the first day of a stay, `visitDelta` rounds later.
    const day = ((cycle - m.offset) % cycle) + cycle * (10 + visitDelta);
    g.state.time.worldSec = day * DAY_REAL_SEC + 10;
  };

  it('keeps its lots when you break through mid-visit, and uses the new realm next visit', () => {
    const g = made();
    g.state.player.realm = 1;
    arrive(g, 0);
    layOutStalls(g.state);
    const visit = merchantWhere(g.state, m).visit;
    expect(g.state.merchants[m.id].realm).toBe(1);
    const lots = merchantStock(g.state, m, visit);
    g.state.player.realm = 4;
    layOutStalls(g.state);
    expect(merchantStock(g.state, m, visit)).toEqual(lots);
    arrive(g, 1);
    layOutStalls(g.state);
    expect(g.state.merchants[m.id].realm).toBe(4);
  });

  it('uses the current realm for an older visit with none recorded', () => {
    const g = made();
    g.state.player.realm = 2;
    arrive(g, 0);
    const visit = merchantWhere(g.state, m).visit;
    g.state.merchants[m.id] = { visit, bought: [] };
    const a = merchantStock(g.state, m, visit);
    g.state.player.realm = 5;
    expect(merchantStock(g.state, m, visit)).not.toEqual(a);
    layOutStalls(g.state);
    expect(g.state.merchants[m.id].realm).toBe(5);
  });
});

describe('save 138', () => {
  it('gives an older save safe defaults for everything new', () => {
    const g = made();
    const raw = JSON.parse(JSON.stringify(g.state));
    raw.version = 137;
    delete raw.treasures.hourglassLevel;
    delete raw.player.profileStatus;
    delete raw.player.lastRealmChange;
    raw.merchants = { [MERCHANTS[0].id]: { visit: 3, bought: ['x'] } };
    const back = deserialize(JSON.stringify(raw));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.treasures.hourglassLevel).toBe(0);
    expect(back.player.profileStatus).toBeNull();
    expect(back.player.lastRealmChange).toBeNull();
    expect(back.merchants[MERCHANTS[0].id]).toEqual({ visit: 3, bought: ['x'] });
  });

  it('keeps the last breakthrough change through a save', () => {
    const g = made();
    const fig = { attack: 10, maxHp: 100, qiPerSec: 2 };
    g.state.player.realm = 1;
    g.state.player.breakthroughLog = [{ realm: 1, outcome: 'success', age: 20 } as never];
    g.state.player.lastRealmChange = { realm: 1, age: 20, before: fig, after: { attack: 30, maxHp: 300, qiPerSec: 5 } };
    const back = deserialize(JSON.stringify(g.state));
    expect(lastBreakthroughChange(back)?.after.attack).toBe(30);
  });
});

describe('the profile status', () => {
  it('has about twenty lines and accepts only their numbers', () => {
    expect(PROFILE_STATUSES.length).toBeGreaterThanOrEqual(18);
    const g = made();
    expect(g.state.player.profileStatus).toBeNull();
    expect(g.setProfileStatus(1)).toBe(true);
    expect(g.state.player.profileStatus).toBe(1);
    for (const bad of [-1, PROFILE_STATUSES.length, 1.5, NaN, '3' as unknown as number]) expect(g.setProfileStatus(bad)).toBe(false);
    expect(g.state.player.profileStatus).toBe(1);
    expect(g.setProfileStatus(null)).toBe(true);
    expect(g.state.player.profileStatus).toBeNull();
  });
});
