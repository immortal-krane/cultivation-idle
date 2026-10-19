import { describe, expect, it } from 'vitest';
import { DAYS_PER_MONTH, DAY_REAL_SEC } from '../data/time';
import { UPPER_CHALLENGES_PER_DAY, UPPER_NAMES } from '../data/upperSlab';
import { UPPER_OPENS } from '../data/upperMap';
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { stelePurse, tickStele } from './systems/stele';
import { tickUpperSlab, upperBlocker, upperNames, upperPlace, upperProgress, upperPurse, upperSlabOpen, upperTargets } from './systems/upperSlab';

// The Martial Stage pass (2026-10-19): the slab pays for a place, the First Name is remembered, and
// a second slab of thirty immortals opens in the Upper Lands.

function game(realm = UPPER_OPENS): Game {
  const g = new Game(createInitialState(21, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'heavenly', elements: [{ element: 'metal', purity: 90 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.time.worldSec = 400 * DAY_REAL_SEC;
  g.invalidate();
  return g;
}

describe('the Upper Slab', () => {
  it('opens at Spirit Severing with your name at its foot, the strongest far above you', () => {
    const below = game(UPPER_OPENS - 1);
    tickUpperSlab(below);
    expect(upperSlabOpen(below.state)).toBe(false);

    const g = game();
    tickUpperSlab(g);
    expect(upperSlabOpen(g.state)).toBe(true);
    expect(upperPlace(g.state)).toBe(UPPER_NAMES.length + 1);
    const names = upperNames(g.state);
    expect(upperProgress(g.state, names[0])).toBeGreaterThan(UPPER_OPENS + 4);
    expect(upperProgress(g.state, names[names.length - 1])).toBeLessThan(UPPER_OPENS);
  });

  it('opened late, it stands relative to your realm that day, not to Spirit Severing', () => {
    const g = game(10);
    tickUpperSlab(g);
    const names = upperNames(g.state);
    expect(upperProgress(g.state, names[names.length - 1])).toBeGreaterThan(9.5);
    expect(upperProgress(g.state, names[0])).toBeGreaterThan(14);
  });

  it('its names keep climbing on their own', () => {
    const g = game();
    tickUpperSlab(g);
    const top = upperNames(g.state)[0];
    const before = upperProgress(g.state, top);
    g.state.time.worldSec += 60 * DAY_REAL_SEC;
    expect(upperProgress(g.state, top)).toBeGreaterThan(before);
  });

  it('a win takes the place of the name beaten; three bouts a day', () => {
    const g = game();
    tickUpperSlab(g);
    g.state.player.realm = 14;
    g.invalidate();
    const target = upperTargets(g.state)[2];
    const at = upperNames(g.state).findIndex((d) => d.id === target.id);
    expect(g.challengeUpper(target.id)?.won).toBe(true);
    expect(g.state.upperSlab.place).toBe(at);
    expect(g.state.upperSlab.best).toBe(at + 1);
    for (let i = 1; i < UPPER_CHALLENGES_PER_DAY; i++) g.challengeUpper(upperTargets(g.state)[0].id);
    expect(upperBlocker(g.state, upperTargets(g.state)[0].id)).toMatch(/a day/);
  });

  it('the name below comes for your place every ten days', () => {
    const g = game();
    tickUpperSlab(g);
    g.state.upperSlab.place = 0;
    g.state.player.realm = 1;
    g.invalidate();
    g.state.time.worldSec += 11 * DAY_REAL_SEC;
    tickUpperSlab(g);
    expect(g.state.upperSlab.place).toBe(1);
  });

  it('pays its purse at the turn of the month, more the higher you stand', () => {
    const g = game();
    tickUpperSlab(g);
    const low = upperPurse(g.state);
    g.state.upperSlab.place = 0;
    expect(upperPurse(g.state)).toBeGreaterThan(low * 5);
    const stones = g.state.spiritStones;
    g.state.time.worldSec += DAYS_PER_MONTH * DAY_REAL_SEC;
    g.state.upperSlab.defendDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    tickUpperSlab(g);
    expect(g.state.spiritStones).toBe(stones + upperPurse(g.state));
  });
});

describe('the regional stele', () => {
  it('pays the First Name a month, and remembers how long it was held', () => {
    const g = game(3);
    tickStele(g);
    g.state.stele.order = ['you', ...g.state.stele.order.filter((id) => id !== 'you')];
    expect(stelePurse(g.state)).toBeGreaterThan(0);
    const stones = g.state.spiritStones;
    for (let d = 0; d < DAYS_PER_MONTH + 2; d++) {
      g.state.time.worldSec += DAY_REAL_SEC;
      g.state.stele.lastChallengeDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
      g.state.stele.order = ['you', ...g.state.stele.order.filter((id) => id !== 'you')];
      tickStele(g);
    }
    expect(g.state.spiritStones).toBeGreaterThan(stones);
    expect(g.state.stats.steleFirstDays).toBeGreaterThanOrEqual(DAYS_PER_MONTH);
    expect(ACHIEVEMENT_BY_ID.firstNameHeld.progress(g.state)[0]).toBeGreaterThanOrEqual(30);
  });
});

describe('save migration to version 57', () => {
  it('a version 56 save has an unopened Upper Slab', () => {
    const g = game();
    const raw = JSON.parse(serialize(g.state));
    delete raw.upperSlab;
    delete raw.stele.firstSince;
    delete raw.stele.purseMonth;
    delete raw.stele.checkedDay;
    raw.version = 56;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.upperSlab.openedAt).toBe(-1);
    expect(loaded.stele.firstSince).toBe(-1);
  });
});
