import { describe, expect, it } from 'vitest';
import { setOf } from './systems/equipSets';
import { swapLosses } from './systems/gearCompare';
import { Game } from './game';
import { createInitialState } from './state';

// The Foundations audit, 8 Dec 2026: the ring names the set bonus and the natal bond a swap breaks.

describe('swapping a worn piece', () => {
  it('names the set bonus that stops and the natal treasure taken off', () => {
    const g = new Game(createInitialState(71, 0), 'test');
    g.createCharacter({
      name: 'Test',
      root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
      physique: null,
      luck: 50,
      manual: 'azureWoodScripture',
      path: 'jian',
    });
    const s = g.state;
    s.action = null;
    s.player.realm = 3;
    s.player.ageYears = 20;
    for (const slot of ['weapon', 'robe', 'treasure'] as const) s.equipment[slot] = null;
    s.bank.star_iron_sword = 1;
    s.bank.leviathan_scale_robe = 1;
    s.bank.sea_sovereign_pearl = 1;
    s.bank.flame_silk_robe = 1;
    g.equip('star_iron_sword');
    g.equip('leviathan_scale_robe');
    g.equip('sea_sovereign_pearl');
    s.natal = { itemId: 'leviathan_scale_robe', realm: 3 };

    const set = setOf('leviathan_scale_robe')!;
    const losses = swapLosses(s, 'flame_silk_robe');
    expect(losses).toEqual([
      { kind: 'set', name: set.name, pieces: 3, lost: set.three },
      { kind: 'natal', name: expect.any(String), lost: [] },
    ]);
    // Nothing breaks when the slot is empty.
    s.equipment.robe = null;
    expect(swapLosses(s, 'flame_silk_robe')).toEqual([]);
  });
});
