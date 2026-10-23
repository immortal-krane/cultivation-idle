import { describe, expect, it } from 'vitest';
import { PERKS, TREE, TREE_BY_PERK, treePosition } from '../data/legacy';
import { Game } from './game';
import { createInitialState } from './state';
import { perkBuyCheck } from './systems/legacy';

// The imprint tree (the owner's skill tree, 2026-10-23): every legacy perk on a branch round the
// soul, each opening from one nearer the soul.

describe('the imprint tree', () => {
  it('holds every perk once, and nothing that is not a perk', () => {
    expect(TREE.map((n) => n.perk).sort()).toEqual(PERKS.map((p) => p.id).sort());
  });

  it('grows each node from one nearer the soul on its own branch', () => {
    for (const n of TREE) {
      if (n.ring === 1) expect(n.from, `${n.perk} is beside the soul`).toEqual([]);
      for (const f of n.from) {
        const parent = TREE_BY_PERK[f];
        expect(parent, `${n.perk} grows from ${f}, which is not on the tree`).toBeDefined();
        // Outward only; a confluence reaches across to the branch beside its own.
        expect(parent.ring, `${n.perk} grows inward`).toBeLessThan(n.ring);
        if (!n.tier) expect(parent.branch).toBe(n.branch);
      }
    }
  });

  it('keeps nodes apart, and on the board', () => {
    const at = TREE.map((n) => ({ id: n.perk, ...treePosition(n) }));
    for (const a of at) {
      expect(a.x).toBeGreaterThan(0.04);
      expect(a.x).toBeLessThan(0.96);
      expect(a.y).toBeGreaterThan(0.04);
      expect(a.y).toBeLessThan(0.96);
      for (const b of at) if (a.id < b.id) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} and ${b.id} overlap`).toBeGreaterThan(0.07);
    }
  });

  it('opens a node only once one it grows from has a rank, and keeps a rank held before the tree', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    g.state.legacy.imprints = 10_000;
    expect(perkBuyCheck(g.state, 'steadyBase').ok).toBe(false);
    expect(perkBuyCheck(g.state, 'steadyBase').reason).toMatch(/Echoes of Cultivation/);
    g.buyPerk('cultivationMemory');
    expect(g.state.legacy.perks.cultivationMemory).toBe(1);
    expect(perkBuyCheck(g.state, 'steadyBase').ok).toBe(true);
    // A rank bought before the tree, with nothing below it, can still be raised.
    g.state.legacy.perks.heavensFavor = 1;
    expect(perkBuyCheck(g.state, 'heavensFavor').ok).toBe(true);
  });

  it('opens a keystone only for a branch walked to its end, and a confluence from either side', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    g.state.legacy.imprints = 100_000;
    for (const id of ['cultivationMemory', 'steadyBase', 'deepDantian', 'purityRemembered']) g.buyPerk(id);
    expect(perkBuyCheck(g.state, 'heartOfFurnace').ok).toBe(false);
    expect(perkBuyCheck(g.state, 'heartOfFurnace').reason).toMatch(/Unshaken Base/);
    // The confluence with Life opens from the Cultivation side alone.
    expect(perkBuyCheck(g.state, 'patientFields').ok).toBe(true);
    for (const id of ['calmQi', 'unshakenBase']) g.buyPerk(id);
    expect(perkBuyCheck(g.state, 'heartOfFurnace').ok).toBe(true);
  });
});
