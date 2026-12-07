import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { itemCount } from './systems/inventory';

// Half a sword (fair-play audit F2, docs/LOOPHOLE-AUDIT-2026-12-07.md). Selling half of one left half
// in the ring; equipping looked only for "more than none", so the half was worn as a whole sword and
// taken off as one: a sword sold for twice its price, as often as you liked. Ranked Ascent replays
// these commands with whatever numbers the page sends, so it reached the checked board too.

const SWORD = 'iron_sword';

/** A cultivator in a town with a market and an auction house, wearing nothing. */
function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Keeper', gender: 'female', root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  g.saveNow = () => true;
  const s = g.state;
  s.map.regionId = 'azureFoothills';
  s.action = null;
  s.player.realm = 3;
  s.spiritStones = 1000;
  for (const slot of Object.keys(s.equipment) as (keyof typeof s.equipment)[]) s.equipment[slot] = null;
  s.bank[SWORD] = 1;
  return g;
}

describe('only whole things change hands', () => {
  it('a part of an item is not sold, consigned, or worn as a whole one', () => {
    for (const qty of [0.5, 1.5, -1, Number.NaN, Infinity]) {
      const g = game();
      const s = g.state;
      g.sell(SWORD, qty);
      expect(g.consignItem(SWORD, qty)).toBe(false);
      expect(itemCount(s, SWORD)).toBe(1);
      expect(s.spiritStones).toBe(1000);
      expect(s.auction.consignments).toHaveLength(0);
    }
  });

  it('what is held in part cannot be worn, so taking it off gives back nothing more', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 0.5;
    g.equip(SWORD);
    expect(s.equipment.weapon).toBeNull();
    g.unequip('weapon');
    expect(itemCount(s, SWORD)).toBe(0.5);
  });

  it('handing in a negative number of pieces does not add them to the ring', () => {
    const g = game();
    g.handInToOrder(SWORD, -5);
    g.handInToOrder(SWORD, 0.5);
    expect(itemCount(g.state, SWORD)).toBe(1);
  });

  it('a whole sword still sells, consigns and is worn as before', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 3;
    g.sell(SWORD, 1);
    expect(itemCount(s, SWORD)).toBe(2);
    expect(s.spiritStones).toBeGreaterThan(1000);
    expect(g.consignItem(SWORD, 1)).toBe(true);
    g.equip(SWORD);
    expect(s.equipment.weapon).toBe(SWORD);
    expect(itemCount(s, SWORD)).toBe(0);
  });
});
