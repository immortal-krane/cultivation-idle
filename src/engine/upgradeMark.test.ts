import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { createInitialState } from './state';
import { isUpgrade } from './systems/gearCompare';
import { weaponBehind } from './systems/natal';

// The upgrade mark on recipes and shop rows (Kit, 2026-12-06): gear that would only raise your numbers.

describe('the upgrade mark', () => {
  it('marks a better weapon than the one worn, never a worse one or one above your realm', () => {
    const g = new Game(createInitialState(5, 0), 'test');
    g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    const s = g.state;
    // The same sword at a better grade: every number it gives is higher, nothing else changes.
    const base = Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && !i.baseId && i.equip.realmReq === 0 && Object.values(ITEMS).some((x) => x.baseId === i.id))!;
    const grades = Object.values(ITEMS).filter((x) => x.baseId === base.id);
    const weak = base.id;
    const strong = grades[grades.length - 1].id;
    s.equipment.weapon = weak;
    g.invalidate();
    expect(isUpgrade(s, strong)).toBe(true);
    s.equipment.weapon = strong;
    g.invalidate();
    expect(isUpgrade(s, weak)).toBe(false);
    const high = Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq > s.player.realm)!;
    expect(isUpgrade(s, high.id)).toBe(false);
    expect(isUpgrade(s, 'minor_healing_pill')).toBe(false);
  });

  it('says when the weapon held is two realms or more behind yours', () => {
    const g = new Game(createInitialState(5, 0), 'test');
    g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    const s = g.state;
    const early = Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq === 0)!;
    s.equipment.weapon = early.id;
    s.player.realm = 1;
    expect(weaponBehind(s)).toBeNull();
    s.player.realm = 3;
    expect(weaponBehind(s)).toMatchObject({ itemId: early.id, natal: false });
    s.equipment.weapon = null;
    expect(weaponBehind(s)).toBeNull();
  });
});
