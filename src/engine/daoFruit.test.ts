import { describe, expect, it } from 'vitest';
import { LOT_POOL } from '../data/auction';
import { daoFruitFor } from '../data/daos';
import { ITEMS } from '../data/items';
import { SECRET_REALMS } from '../data/secretRealms';
import { WORLD_BOSSES } from '../data/worldBosses';
import { Game } from './game';
import { createInitialState } from './state';
import { daoCatalysts } from './systems/dao';

// Dao Fruit (2026-10-20): a catalyst for any Dao in three grades, from secret realms, world bosses
// and the auction, so the later Daos of eighty-two do not run short at their Dao Barriers.

const FRUIT = ['dao_fruit_lesser', 'dao_fruit_greater', 'dao_fruit_heavenly'];

describe('Dao Fruit', () => {
  it('comes in three grades, each worth more, each usable on any Dao', () => {
    const bonus = FRUIT.map((id) => ITEMS[id].daoCatalyst!.bonus);
    expect(bonus).toEqual([...bonus].sort((a, b) => a - b));
    expect(FRUIT.every((id) => !ITEMS[id].daoCatalyst!.dao)).toBe(true);
    const g = new Game(createInitialState(1, 0), 'test');
    g.state.bank.dao_fruit_greater = 1;
    expect(daoCatalysts(g.state, 'gu')).toContain('dao_fruit_greater');
    expect(daoCatalysts(g.state, 'heaven')).toContain('dao_fruit_greater');
  });

  it('is found in secret realms, world bosses’ shares and at auction, by realm', () => {
    for (const r of SECRET_REALMS.filter((x) => x.maxRealm >= 3)) expect(r.treasures.some((t) => FRUIT.includes(t.itemId)), r.id).toBe(true);
    for (const b of WORLD_BOSSES) expect([...b.silver, ...b.gold].some((t) => FRUIT.includes(t.itemId)), b.id).toBe(true);
    for (const id of FRUIT) expect(LOT_POOL.some((l) => l.kind === 'item' && l.id === id), id).toBe(true);
    expect(daoFruitFor(3)).toBe('dao_fruit_lesser');
    expect(daoFruitFor(9)).toBe('dao_fruit_greater');
    expect(daoFruitFor(14)).toBe('dao_fruit_heavenly');
  });
});
