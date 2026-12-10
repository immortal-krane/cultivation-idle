import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { DAOS } from '../data/daos';
import { ITEM_LIST, ITEMS } from '../data/items';
import { SEASON_EPOCH_HOURS } from '../data/rankedStart';
import { EPOCHS, UNIVERSE_REALM, UNIVERSES, type UniverseKey } from '../data/universe';
import { Game } from './game';
import { collectSources } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { addItem } from './systems/inventory';
import { endLife, rebirthLedger, rebirthState } from './systems/legacy';
import { beginBlocker, beginEpoch, chooseShape, currentEpoch, epochReady, shaping, shapingSlowed, shapingSpeed, tickUniverse, epochProject, giveToEpoch, PROJECT_WORK_PCT, PROJECT_WORKS, supplyWorth, workStones, workWorth } from './systems/universe';

// Beyond Dao Ancestor (roadmap stage 13): a universe in nine epochs, kept through every life.

function ancestor(seed = 6): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Ancestor', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = UNIVERSE_REALM;
  g.state.action = { type: 'meditate' };
  return g;
}

/** Enough understanding and fragments for the epoch underway. */
function prepare(g: Game): void {
  const e = currentEpoch(g.state)!;
  for (const id of e.daos) g.state.daos[id] = { ...(g.state.daos[id] ?? { percent: 0, epiphany: false, confusionSec: 0 }), level: 9 } as never;
  addItem(g.state, 'dao_fragment', e.fragments);
}

/** Cultivate until the epoch underway is whole. */
function shape(g: Game): void {
  const e = currentEpoch(g.state)!;
  tickUniverse(g, e.hours * 3600);
}

describe('the epochs', () => {
  it('are nine, each asking for real Daos, with three shapes, taking about a month in all', () => {
    expect(EPOCHS).toHaveLength(9);
    for (const e of EPOCHS) {
      for (const id of e.daos) expect(DAOS[id], `${e.id}: ${id}`).toBeTruthy();
      expect(e.levels).toBeLessThanOrEqual(e.daos.length * 9);
      expect(new Set(e.shapes.map((s) => s.id)).size).toBe(3);
    }
    const days = EPOCHS.reduce((sum, e) => sum + e.hours, 0) / 24;
    expect(days).toBeGreaterThan(28);
    expect(days).toBeLessThan(40);
  });

  it('give a noticeable but not huge bonus each: about +35% across the nine', () => {
    for (const e of EPOCHS) {
      for (const s of e.shapes) {
        for (const m of s.modifiers) {
          if (m.key === 'lifespanFlat') continue;
          expect(m.value, `${e.id}/${s.id}`).toBeGreaterThanOrEqual(3);
          expect(m.value, `${e.id}/${s.id}`).toBeLessThanOrEqual(5);
        }
      }
    }
  });
});

describe('forging', () => {
  it('begins at Dao Ancestor with understanding and fragments, which it uses up', () => {
    const g = ancestor();
    expect(beginBlocker(g.state)).toMatch(/levels/);
    prepare(g);
    g.state.player.realm = UNIVERSE_REALM - 1;
    expect(beginBlocker(g.state)).toMatch(/Dao Ancestor/);
    g.state.player.realm = UNIVERSE_REALM;
    expect(beginEpoch(g)).toBe(true);
    expect(g.state.bank.dao_fragment ?? 0).toBe(0);
    expect(beginBlocker(g.state)).toMatch(/already/);
  });

  it('takes shape whatever you are doing (inirlan), and is finished by choosing its shape', () => {
    const g = ancestor();
    prepare(g);
    beginEpoch(g);
    g.state.action = null;
    expect(shaping(g.state)).toBe(true);
    tickUniverse(g, 3600);
    expect(g.state.legacy.universe.hours).toBe(1);
    shape(g);
    expect(epochReady(g.state)).toBe(true);
    expect(chooseShape(g, 'not-a-shape')).toBe(false);
    expect(chooseShape(g, EPOCHS[0].shapes[1].id)).toBe(true);
    expect(g.state.legacy.universe.epoch).toBe(1);
    expect(collectSources(g.state).some((x) => x.source.startsWith('Your universe'))).toBe(true);
  });

  it('forges all nine, and is then whole', () => {
    const g = ancestor();
    for (let i = 0; i < EPOCHS.length; i++) {
      prepare(g);
      expect(beginEpoch(g), `epoch ${i + 1}`).toBe(true);
      shape(g);
      expect(chooseShape(g, EPOCHS[i].shapes[0].id)).toBe(true);
    }
    expect(currentEpoch(g.state)).toBeNull();
    expect(beginBlocker(g.state)).toMatch(/whole/);
    expect(g.state.stats.epochsForged).toBe(9);
  });
});

describe('every life after', () => {
  it('keeps the universe through rebirth, its bonuses from birth, and an epoch underway goes on taking shape', () => {
    const g = ancestor();
    prepare(g);
    beginEpoch(g);
    shape(g);
    chooseShape(g, EPOCHS[0].shapes[0].id);
    prepare(g);
    beginEpoch(g);
    tickUniverse(g, 3600);
    endLife(g, 'voluntary');
    const next = new Game(rebirthState(g.state)!, 'test');
    expect(next.state.legacy.universe.epoch).toBe(1);
    expect(next.state.legacy.universe.begun).toBe(true);
    expect(collectSources(next.state).some((x) => x.source.startsWith('Your universe'))).toBe(true);
    // It was paid for at Dao Ancestor; a new life at the first realm does not stop it (players, 2026-12).
    expect(next.state.player.realm).toBe(0);
    expect(shaping(next.state)).toBe(true);
    const hours = next.state.legacy.universe.hours;
    tickUniverse(next, 3600);
    expect(next.state.legacy.universe.hours).toBe(hours + 1);
  });

  it('is kept through a save, and an old save starts with none', () => {
    const g = ancestor();
    prepare(g);
    beginEpoch(g);
    expect(deserialize(serialize(g.state)).legacy.universe.begun).toBe(true);
    const old = JSON.parse(serialize(g.state));
    delete old.legacy.universe;
    old.version = 75;
    expect(deserialize(JSON.stringify(old)).legacy.universe).toEqual({ epoch: 0, shapes: [], begun: false, hours: 0 });
  });
});

// An epoch begun and paid for is never bought back (players, 2026-12): it keeps its hours and goes on
// at its plain pace through death, the wheel, a reload and time away, in either universe.
describe('an epoch underway, through reincarnation', () => {
  const HOUR = 3600;
  const world = (g: Game, which: UniverseKey) => (which === 'first' ? g.state.legacy.universe : g.state.legacy.universe2);

  /** A cultivator at the universe's realm with its epoch begun and `hours` of it shaped. */
  function underway(which: UniverseKey, hours: number): Game {
    const g = ancestor();
    const def = UNIVERSES[which];
    g.state.player.realm = def.realm;
    const e = def.epochs[0];
    for (const id of e.daos) g.state.daos[id] = { ...(g.state.daos[id] ?? { percent: 0, epiphany: false, confusionSec: 0 }), level: 9 } as never;
    addItem(g.state, def.offering, e.fragments);
    expect(beginEpoch(g, which)).toBe(true);
    g.state.action = null;
    g.simulate(hours * HOUR, 600);
    return g;
  }

  /** Die, pass through the wheel, and wake at the first realm. */
  function reborn(g: Game): Game {
    endLife(g, 'voluntary');
    const next = new Game(rebirthState(g.state)!, 'test');
    expect(next.state.player.realm).toBe(0);
    return next;
  }

  for (const which of ['first', 'second'] as const) {
    it(`${which}: keeps its hours and gains exactly the hours lived, through a reload, time away and a second rebirth`, () => {
      const g = underway(which, 5);
      expect(world(g, which).hours).toBeCloseTo(5, 6);
      const offering = g.state.bank[UNIVERSES[which].offering] ?? 0;

      let life = reborn(g);
      expect(world(life, which).begun).toBe(true);
      expect(world(life, which).hours).toBeCloseTo(5, 6);
      expect(shapingSpeed(life.state)).toBe(1);
      life.simulate(3 * HOUR, 600);
      expect(world(life, which).hours).toBeCloseTo(8, 6);

      // A reload neither loses nor adds an hour.
      life = new Game(deserialize(serialize(life.state)), 'test');
      expect(world(life, which).hours).toBeCloseTo(8, 6);

      // Time away is caught up by the same steps, flagged offline.
      life.simulate(4 * HOUR, 60, true);
      expect(world(life, which).hours).toBeCloseTo(12, 6);

      // And again through a second life: nothing is paid twice.
      const third = reborn(life);
      expect(world(third, which).hours).toBeCloseTo(12, 6);
      third.simulate(2 * HOUR, 600, true);
      expect(world(third, which).hours).toBeCloseTo(14, 6);
      expect(third.state.bank[UNIVERSES[which].offering] ?? 0).toBeLessThanOrEqual(offering);
    });

    it(`${which}: grows between lives, becomes whole away, is claimed once at a low realm, and the next waits for its realm`, () => {
      const def = UNIVERSES[which];
      const e = def.epochs[0];
      const g = underway(which, 5);
      endLife(g, 'voluntary');
      // Dead, before the wheel: the world keeps turning.
      g.simulate(HOUR, 600);
      expect(world(g, which).hours).toBeCloseTo(6, 6);
      const life = new Game(rebirthState(g.state)!, 'test');
      const before = life.state.stats.epochsForged ?? 0;
      life.simulate(e.hours * HOUR, 600, true);
      expect(world(life, which).hours).toBe(e.hours);
      expect(epochReady(life.state, which)).toBe(true);
      expect(life.state.player.realm).toBeLessThan(def.realm);
      expect(chooseShape(life, e.shapes[0].id, which)).toBe(true);
      expect(chooseShape(life, e.shapes[1].id, which)).toBe(false);
      expect(world(life, which).epoch).toBe(1);
      expect(world(life, which).shapes).toEqual([e.shapes[0].id]);
      expect(life.state.stats.epochsForged).toBe(before + 1);
      // The next epoch keeps every requirement, the realm first.
      const next = def.epochs[1];
      for (const id of next.daos) life.state.daos[id] = { ...(life.state.daos[id] ?? { percent: 0, epiphany: false, confusionSec: 0 }), level: 9 } as never;
      addItem(life.state, def.offering, next.fragments);
      expect(beginBlocker(life.state, which)).toMatch(/can begin an epoch/);
      expect(beginEpoch(life, which)).toBe(false);
      expect(life.state.bank[def.offering]).toBe(next.fragments);
      life.simulate(HOUR, 600);
      expect(world(life, which).hours).toBe(0);
      life.state.player.realm = def.realm;
      expect(beginEpoch(life, which)).toBe(true);
    });
  }

  it('one universe underway does not start or move the other', () => {
    const g = underway('first', 2);
    const life = reborn(g);
    life.simulate(HOUR, 600);
    expect(life.state.legacy.universe.hours).toBeCloseTo(3, 6);
    expect(life.state.legacy.universe2).toEqual({ epoch: 0, shapes: [], begun: false, hours: 0 });
  });

  it('says so before the wheel: the rebirth preview names the epoch and what still waits', () => {
    const g = underway('first', 5);
    // Said apart from what is simply kept, under "Goes on while you are reborn" (Foundations audit).
    const running = rebirthLedger(g.state).running.join(' | ');
    expect(running).toMatch(/underway: its 5 of 60 hours/);
    expect(running).toMatch(/goes on taking shape/);
  });

  it('a quickening from the last life is explained while it sleeps', () => {
    const g = underway('first', 1);
    expect(shapingSlowed(g.state)).toBeNull();
    g.state.legacy.remembered.daos.world = 9;
    expect(shapingSlowed(g.state)).toMatch(/plain pace/);
  });
});

// The wait (players, 2026-12): a full bar, spoils nobody wants, and days on the clock. Three works,
// each once an epoch, each a fixed share of it. The one who only waits loses nothing.
describe('the works of a forming world', () => {
  /** A pill, talisman or meal worth a Dao Ancestor's while, and a spoil of the realm's own beasts. */
  const SUPPLY = ITEM_LIST.filter((i) => (i.pill || i.talisman || i.food) && i.sellPrice >= supplyWorth('first')).sort((a, b) => a.sellPrice - b.sellPrice)[0].id;
  const SPOIL = Object.values(MONSTERS)
    .filter((m) => m.realm >= UNIVERSE_REALM - 1)
    .flatMap((m) => m.loot.map((l) => l.itemId))
    .find((id) => !ITEMS[id].equip && !ITEMS[id].teaches && id !== 'dao_fragment' && ITEMS[id].sellPrice >= workWorth('first'))!;

  function begun(): Game {
    const g = ancestor();
    prepare(g);
    beginEpoch(g);
    return g;
  }

  it('offers none before an epoch is begun or once it is whole', () => {
    const g = ancestor();
    expect(epochProject(g.state)).toBeNull();
    prepare(g);
    beginEpoch(g);
    expect(epochProject(g.state)!.works.map((w) => w.id)).toEqual(['stone', 'spoils', 'supplies']);
    shape(g);
    expect(epochProject(g.state)).toBeNull();
    expect(giveToEpoch(g, 'first', 'stone')).toBe(false);
  });

  it('each asks for a surplus, takes exactly what it showed, and shapes 6% of the epoch at once, one time', () => {
    const g = begun();
    const s = g.state;
    const each = (EPOCHS[0].hours * PROJECT_WORK_PCT) / 100;
    expect(epochProject(s)!.hoursEach).toBeCloseTo(each);
    expect(epochProject(s)!.works.every((w) => w.blocker)).toBe(true);
    expect(giveToEpoch(g, 'first', 'stone')).toBe(false);

    s.spiritStones = workStones('first') + 7;
    expect(giveToEpoch(g, 'first', 'stone')).toBe(true);
    expect(s.spiritStones).toBe(7);
    expect(s.legacy.universe.hours).toBeCloseTo(each);
    s.spiritStones = workStones('first');
    expect(giveToEpoch(g, 'first', 'stone')).toBe(false);
    expect(s.spiritStones).toBe(workStones('first'));

    addItem(s, 'minor_healing_pill', 50);
    expect(epochProject(s)!.works.find((w) => w.id === 'supplies')!.blocker).toMatch(/can spare/);
    addItem(s, SUPPLY, 50);
    const shown = epochProject(s)!.works.find((w) => w.id === 'supplies')!;
    expect(shown.blocker).toBeNull();
    expect(shown.takes).toEqual([{ itemId: SUPPLY, qty: 40 }]);
    expect(giveToEpoch(g, 'first', 'supplies')).toBe(true);
    expect(s.bank[SUPPLY]).toBe(10);
    expect(s.legacy.universe.hours).toBeCloseTo(each * 2);
    expect(s.legacy.universe.works).toEqual(['stone', 'supplies']);
  });

  it('supplies ask what the universe realm’s own crafts are worth, not a foe’s purse (players, 2026-12-04)', () => {
    for (const which of ['first', 'second'] as const) {
      const realm = UNIVERSES[which].realm;
      expect(ITEMS[`hg_${realm}_pill`].sellPrice).toBeGreaterThanOrEqual(supplyWorth(which));
      expect(supplyWorth(which)).toBeLessThan(workWorth(which));
    }
    // A lower tier's pill does not furnish a Dao Ancestor's world.
    expect(ITEMS['hg_15_pill'].sellPrice).toBeLessThan(supplyWorth('first'));
    const g = begun();
    addItem(g.state, `hg_${UNIVERSE_REALM}_pill`, 40);
    expect(epochProject(g.state)!.works.find((w) => w.id === 'supplies')!.blocker).toBeNull();
  });

  it('never takes what is locked or starred, nor the epoch’s own offering, and spoils must be of the universe’s own beasts', () => {
    const g = begun();
    const s = g.state;
    addItem(s, SUPPLY, 50);
    s.locked = [...(s.locked ?? []), SUPPLY];
    expect(epochProject(s)!.works.find((w) => w.id === 'supplies')!.blocker).toMatch(/can spare/);
    addItem(s, 'wolf_pelt', 500);
    addItem(s, 'dao_fragment', 500);
    expect(epochProject(s)!.works.find((w) => w.id === 'spoils')!.blocker).toMatch(/Needs 150/);
    addItem(s, SPOIL, 200);
    expect(giveToEpoch(g, 'first', 'spoils')).toBe(true);
    expect(s.bank[SPOIL]).toBe(50);
    expect(s.bank.dao_fragment).toBe(500);
  });

  it('all three shorten the wait by a little under a fifth, and the epoch after starts with none given', () => {
    const g = begun();
    const s = g.state;
    s.spiritStones = workStones('first');
    addItem(s, SUPPLY, 40);
    addItem(s, SPOIL, 150);
    for (const w of PROJECT_WORKS) expect(giveToEpoch(g, 'first', w.id), w.id).toBe(true);
    expect(s.legacy.universe.hours).toBeCloseTo(EPOCHS[0].hours * 0.18);
    // Waiting alone still finishes it, at the ordinary pace.
    tickUniverse(g, EPOCHS[0].hours * 0.82 * 3600 - 60);
    expect(epochReady(s)).toBe(false);
    tickUniverse(g, 120);
    expect(epochReady(s)).toBe(true);
    chooseShape(g, EPOCHS[0].shapes[0].id);
    expect(s.legacy.universe.works).toBeUndefined();
    prepare(g);
    beginEpoch(g);
    expect(epochProject(s)!.works.every((w) => !w.given)).toBe(true);
  });

  it('is kept through a save and through the wheel, so a work is never given twice to one epoch', () => {
    const g = begun();
    g.state.spiritStones = workStones('first');
    giveToEpoch(g, 'first', 'stone');
    const loaded = new Game(deserialize(serialize(g.state)), 'test');
    expect(epochProject(loaded.state)!.works.find((w) => w.id === 'stone')!.given).toBe(true);
    endLife(loaded, 'voluntary');
    const next = new Game(rebirthState(loaded.state)!, 'test');
    expect(epochProject(next.state)!.works.find((w) => w.id === 'stone')!.given).toBe(true);
    // A life fresh from the wheel has nothing the other two ask for.
    expect(epochProject(next.state)!.works.filter((w) => !w.given).every((w) => w.blocker)).toBe(true);
  });
});

describe('a season epoch (hentaiko)', () => {
  it('forms in 12 hours in a Ranked Ascent season, and a regular one does not', () => {
    const season = ancestor();
    season.state.legacy.seasonal = true;
    const regular = ancestor();
    for (const g of [season, regular]) {
      prepare(g);
      expect(beginEpoch(g)).toBe(true);
      tickUniverse(g, SEASON_EPOCH_HOURS * 3600);
    }
    expect(epochReady(season.state)).toBe(true);
    expect(epochReady(regular.state)).toBe(false);
    expect(currentEpoch(regular.state)!.hours).toBeGreaterThan(SEASON_EPOCH_HOURS);
  });
});
