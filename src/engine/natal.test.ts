import { describe, expect, it } from 'vitest';
import { REFINING_STONE } from '../data/crafting';
import { ITEMS } from '../data/items';
import { REALMS, realmTitle } from '../data/realms';
import { Game } from './game';
import { createInitialState } from './state';
import { addItem } from './systems/inventory';
import { bindBlocker, fullyTempered, natalGrowth, NATAL_SHARE_PER_REALM, temperBlocker, temperCost } from './systems/natal';

// The natal treasure (El): gear that grows with you, as far as you temper it.

const weapon = Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq === 1 && i.equip.modifiers.some((m) => m.key === 'attackFlat'))!;

function armed(realm = 5): Game {
  const g = new Game(createInitialState(88, 0), 'test');
  g.createCharacter({
    name: 'Bearer',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.spiritStones = 1e15;
  addItem(g.state, weapon.id, 1);
  g.state.equipment.weapon = weapon.id;
  g.invalidate();
  return g;
}

describe('the natal treasure', () => {
  it('binds a piece you have, and starts at the realm it was made for', () => {
    const g = armed();
    expect(bindBlocker(g.state, 'no_such_item')).toMatch(/gear/);
    const atk = g.mods().attackFlat;
    expect(g.bindNatal(weapon.id)).toBe(true);
    expect(g.state.natal).toEqual({ itemId: weapon.id, realm: 1 });
    expect(g.mods().attackFlat).toBe(atk);
  });

  it('tempered realm by realm, its flat numbers follow the realm as if forged there, its shares a little', () => {
    const g = armed(5);
    g.bindNatal(weapon.id);
    addItem(g.state, REFINING_STONE, 1000);
    const base = weapon.equip!.modifiers.find((m) => m.key === 'attackFlat')!.value;
    const before = g.mods().attackFlat;
    while (!temperBlocker(g.state)) g.temperNatal();
    expect(g.state.natal.realm).toBe(5);
    expect(temperBlocker(g.state)).toMatch(/as far as you have come/);
    const grown = base * (REALMS[5].stats.attack / REALMS[1].stats.attack);
    expect(g.mods().attackFlat - before).toBeCloseTo(grown - base, 3);
    expect(natalGrowth(g.state, weapon.id, 'attackPct')).toBeCloseTo(1 + NATAL_SHARE_PER_REALM * 4);
    // A chance is not an amount: crit chance stays what the treasure was made with (2026-12-04).
    expect(natalGrowth(g.state, weapon.id, 'critChancePct')).toBe(1);
  });

  it('tempering costs stones and refining stones, more each realm', () => {
    const g = armed(6);
    g.bindNatal(weapon.id);
    const first = temperCost(g.state);
    expect(temperBlocker(g.state)).toMatch(/Refining Stones/);
    addItem(g.state, REFINING_STONE, first.refiningStones);
    const stones = g.state.spiritStones;
    expect(g.temperNatal()).toBe(true);
    expect(g.state.spiritStones).toBe(stones - first.stones);
    expect(temperCost(g.state).stones).toBeGreaterThan(first.stones);
  });

  it('binding another lets the first go, and its growth with it', () => {
    const g = armed(4);
    g.bindNatal(weapon.id);
    addItem(g.state, REFINING_STONE, 1000);
    g.temperNatal();
    const other = Object.values(ITEMS).find((i) => i.equip?.slot === 'robe' && i.equip.realmReq <= 4)!;
    addItem(g.state, other.id, 1);
    expect(g.bindNatal(other.id)).toBe(true);
    expect(natalGrowth(g.state, weapon.id, 'attackFlat')).toBe(1);
    expect(g.state.natal.realm).toBe(other.equip!.realmReq);
  });

  it('stops at the last realm, and never offers to temper past it', () => {
    const g = armed(REALMS.length - 1);
    g.state.natal = { itemId: weapon.id, realm: REALMS.length - 1 };
    g.state.player.realm = REALMS.length - 1;
    expect(fullyTempered(g.state)).toBe(true);
    expect(temperBlocker(g.state)).toMatch(/last realm/);
    expect(realmTitle(REALMS.length)).toBe(realmTitle(REALMS.length - 1));
  });

  it('with every bond full, a new piece takes the bond of the piece for its own slot (flawzz)', () => {
    const g = armed();
    g.state.trials.done = [5, 9];
    const pick = (slot: 'weapon' | 'robe' | 'treasure', n: number) => Object.values(ITEMS).filter((i) => i.equip?.slot === slot && !i.baseId)[n].id;
    for (const id of [pick('weapon', 0), pick('robe', 0), pick('treasure', 0), pick('weapon', 1), pick('robe', 1), pick('treasure', 1)]) addItem(g.state, id, 1);
    for (const id of [pick('weapon', 0), pick('robe', 0), pick('treasure', 0)]) expect(g.bindNatal(id)).toBe(true);
    // A new robe replaces the old robe, then a new charm the old charm: not the weapon each time.
    expect(g.bindNatal(pick('robe', 1))).toBe(true);
    expect(g.bindNatal(pick('treasure', 1))).toBe(true);
    const bound = [g.state.natal, ...g.state.natalExtra].map((b) => b.itemId);
    expect(bound).toEqual([pick('weapon', 0), pick('robe', 1), pick('treasure', 1)]);
  });
});
