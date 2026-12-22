import { afterEach, describe, expect, it, vi } from 'vitest';
import { REALMS } from '../data/realms';

import { MONSTERS, REGIONS } from '../data/combat';
import { TEACH_GAINS_A_DAY } from '../data/lineage';
import { SECRETS } from '../data/explore';
import { newSimGame } from './balance/sim';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { buyFromOwnShelf, ownShelfBlocker } from './systems/ownSect';
import { itemCount } from './systems/inventory';
import { attemptBreakthrough } from './systems/cultivation';
import { earnStones, spendStones } from './state';

// Loopholes closed after the security audit of 2026-12-22, each as someone would try it.

afterEach(() => vi.useRealTimers());
const DAY = 86_400_000;
const NOON = new Date(2026, 5, 15, 12).getTime();

describe('shops and purses', () => {
  it('a count below one buys nothing and pays nothing', () => {
    const g = newSimGame(3);
    const before = g.state.spiritStones;
    for (const times of [-5, 0, 0.5, NaN]) {
      expect(ownShelfBlocker(g.state, 'x', times)).toBeTruthy();
      buyFromOwnShelf(g, 'x', times);
    }
    expect(g.state.spiritStones).toBe(before);
  });
  it('a price that is not a number changes no purse', () => {
    const g = newSimGame(3);
    const before = g.state.spiritStones;
    earnStones(g.state, NaN, 'x');
    spendStones(g.state, NaN, 'x');
    expect(g.state.spiritStones).toBe(before);
  });
  it('a name every object answers to is no item', () => {
    expect(itemCount(newSimGame(3).state, 'constructor')).toBe(0);
  });
});

describe('once is once', () => {
  it('a secret asked for as a list is not found, and by name once', () => {
    const g = newSimGame(3);
    const def = SECRETS[0];
    g.state.map.regionId = def.regionId;
    expect(g.claimSecret([def.id] as unknown as string)).toBeFalsy();
    expect(g.claimSecret(def.id)).toBeTruthy();
    expect(g.claimSecret(def.id)).toBeFalsy();
  });
  it('a cache is dug by its own number, in the land you stand in', () => {
    const g = newSimGame(3);
    expect(g.digCache('azureFoothills', 0.5)).toBeNull();
    const far = REGIONS.find((r) => r.id !== g.state.map.regionId)!;
    expect(g.digCache(far.id, 0)).toBeNull();
    expect(g.digCache(g.state.map.regionId, 0)).toBeTruthy();
  });
  it('a storm overhead allows no second breakthrough under it', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.player.stage = REALMS[s.player.realm].stageNames.length - 1;
    s.player.cultivation = 1e30;
    s.storm = { target: s.player.realm + 1, chance: 1, wrath: 1, bolt: 0, hp: 10, healsUsed: 0, companionSaved: false, array: null, treasuresUsed: [], raised: null, bolts: [] };
    const realm = s.player.realm;
    for (let i = 0; i < 5; i++) expect(attemptBreakthrough(g, [])).toBeNull();
    expect(s.player.realm).toBe(realm);
  });
});

describe('the device’s clock', () => {
  it('a day forward, a day back and a reload is one day, however often', () => {
    let g = newSimGame(7);
    g.meditate();
    g.state.lastUpdate = NOON;
    g.state.daily.date = '';
    g.settleAfterAway(NOON);
    g.update(NOON + DAY);
    const once = g.state.playSec;
    for (let i = 0; i < 3; i++) {
      // Back to today, and the page opened again.
      g = Game.fromState(deserialize(serialize(g.state)), 'k', NOON);
      g = Game.fromState(deserialize(serialize(g.state)), 'k', NOON + DAY);
    }
    expect(g.state.playSec - once).toBeLessThan(120);
    // And what is truly later still counts.
    g = Game.fromState(deserialize(serialize(g.state)), 'k', NOON + DAY + 3_600_000);
    expect(g.state.playSec - once).toBeGreaterThan(3500);
  }, 60_000);
});

describe('teaching by the dozen', () => {
  it('teaches you more than it cost a few times a day, and after that gives back its cost', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOON);
    const g = newSimGame(7);
    g.state.player.realm = 8;
    g.state.daos.sword = { ...g.state.daos.sword, level: 5, percent: 60 };
    const total = () => g.state.daos.sword.percent + (g.state.daos.sword.banked ?? 0);
    const pupil = () => {
      g.state.lineage.disciples = [{ uid: 1, name: 'Wen', gender: 'female', grade: 'human', realm: 1, progress: 0, taughtCount: 0, takenAt: 0, background: 'x', closeness: 0, read: 0, choice: null, timeDate: null }];
      const before = total();
      for (let i = 0; i < 20 && g.state.lineage.disciples[0].realm === 1; i++) g.teachDisciple(1);
      expect(g.state.lineage.disciples[0].realm).toBe(2);
      return total() - before;
    };
    for (let i = 0; i < TEACH_GAINS_A_DAY; i++) expect(pupil()).toBeGreaterThan(0);
    expect(pupil()).toBeCloseTo(0, 5);
    vi.setSystemTime(NOON + DAY);
    expect(pupil()).toBeGreaterThan(0);
  });
});

describe('kills by hand', () => {
  const hunter = (seasonal: boolean) => {
    const g = newSimGame(3);
    if (seasonal) g.state.legacy.seasonal = true;
    const prey = REGIONS.find((r) => r.id === g.state.map.regionId)!.monsters.find((id) => MONSTERS[id].realm <= g.state.player.realm)!;
    return { g, prey };
  };
  it('in a season, no faster than a fight can go; a steady hunt is paid in full', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOON);
    const { g, prey } = hunter(true);
    let paid = 0;
    for (let i = 0; i < 200; i++) if (g.huntKill(prey)) paid++;
    expect(paid).toBeGreaterThan(0);
    expect(paid).toBeLessThanOrEqual(10);
    for (let i = 0; i < 20; i++) {
      vi.setSystemTime(NOON + 60_000 + i * 30_000);
      expect(g.huntKill(prey), `kill ${i}`).toBeTruthy();
    }
  });
  it('outside a season nothing asks', () => {
    const { g, prey } = hunter(false);
    for (let i = 0; i < 30; i++) expect(g.huntKill(prey)).toBeTruthy();
  });
});

describe('a pasted save', () => {
  it('with clocks a billion days behind, a chronicle of thousands and no proper texts still opens and ticks', () => {
    const raw = JSON.parse(serialize(newSimGame(3).state));
    raw.action = { type: 'skill', actionId: 'gather_spirit_grass', progressSec: 1e15 };
    for (const w of raw.puppets.workers) w.progressSec = 1e15;
    raw.map.regionId = 7;
    raw.log = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, time: 0, text: 'x', kind: 'info' }));
    const s = deserialize(JSON.stringify(raw));
    expect(s.log.length).toBeLessThanOrEqual(201);
    expect(typeof s.map.regionId).toBe('string');
    const g = new Game(s, 'k');
    const from = performance.now();
    g.update(s.lastUpdate + 1000);
    expect(performance.now() - from).toBeLessThan(5000);
  });
});
