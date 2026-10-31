import { describe, expect, it } from 'vitest';
import { DAOS } from '../data/daos';
import { EPOCHS, UNIVERSE_REALM } from '../data/universe';
import { Game } from './game';
import { collectSources } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { addItem } from './systems/inventory';
import { endLife, rebirthState } from './systems/legacy';
import { beginBlocker, beginEpoch, chooseShape, currentEpoch, epochReady, shaping, tickUniverse } from './systems/universe';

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

  it('takes shape only while you cultivate, and is finished by choosing its shape', () => {
    const g = ancestor();
    prepare(g);
    beginEpoch(g);
    g.state.action = null;
    expect(shaping(g.state)).toBe(false);
    tickUniverse(g, 3600);
    expect(g.state.legacy.universe.hours).toBe(0);
    g.state.action = { type: 'meditate' };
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
  it('keeps the universe through rebirth, its bonuses from birth, and an epoch underway waits for Dao Ancestor again', () => {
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
    next.state.action = { type: 'meditate' };
    const hours = next.state.legacy.universe.hours;
    tickUniverse(next, 3600);
    expect(next.state.legacy.universe.hours).toBe(hours);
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
